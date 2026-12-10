import { and, desc, eq } from 'drizzle-orm'
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import * as schema from '../database/schema'
import { AFSTANDEN } from '../../shared/utils/afstanden'
import { berekenBasis, eindeSeizoen, realistischeTijd } from '../../shared/utils/realistisch'
import { vandaag } from '../../shared/utils/tijd'

const { doel, realistischDoel, rit } = schema
type Db = BetterSQLite3Database<typeof schema>

/** De doelen van een schaatser op een afstand, nieuwste eerst. Het eerste is het huidige (ADR-016). */
export function doelenVan(db: Db, schaatserId: number, afstand: number) {
  return db.select().from(doel).where(and(eq(doel.schaatserId, schaatserId), eq(doel.afstand, afstand))).orderBy(desc(doel.id)).all()
}

/** Per afstand: aantal resultaten, beste tijd en verbetering per seizoen. */
export function basisPerAfstand(db: Db, schaatserId: number) {
  const ritten = db.select().from(rit).where(and(eq(rit.schaatserId, schaatserId), eq(rit.status, 'gereden'))).all()
  return new Map(AFSTANDEN.map((a) => {
    const lijst = ritten.filter(r => r.afstand === a && r.eindtijd !== null).map(r => ({ datum: r.datum, tijd: r.eindtijd! }))
    return [a as number, { aantal: lijst.length, ...berekenBasis(lijst) }]
  }))
}
type Basis = ReturnType<typeof basisPerAfstand>

/** Waarvoor gerekend wordt: het huidige doel, of het einde van het seizoen als er geen doel is of als het voorbij is. */
function waarvoor(db: Db, schaatserId: number, afstand: number, nu: string) {
  const huidig = doelenVan(db, schaatserId, afstand)[0]
  return huidig && huidig.einddatum >= nu ? { doelId: huidig.id, einddatum: huidig.einddatum } : { doelId: null, einddatum: null }
}
const opAfstand = (schaatserId: number, afstand: number) => and(eq(realistischDoel.schaatserId, schaatserId), eq(realistischDoel.afstand, afstand))

/** Rekent de realistische tijd uit en slaat die op (ADR-016). */
export function berekenRealistisch(db: Db, schaatserId: number, afstand: number, basis: Basis = basisPerAfstand(db, schaatserId), nu = vandaag()): number | null {
  const { doelId, einddatum } = waarvoor(db, schaatserId, afstand, nu)
  const tijd = realistischeTijd(afstand, basis.get(afstand)!, nu, einddatum)
  // Geen uitkomst meer (bijvoorbeeld na een ander SSR-profiel): dan klopt een eerdere berekening ook niet meer.
  if (tijd === null) db.delete(realistischDoel).where(opAfstand(schaatserId, afstand)).run()
  else db.insert(realistischDoel).values({ schaatserId, doelId, afstand, berekendTot: einddatum ?? eindeSeizoen(nu), realistischeTijd: tijd }).run()
  return tijd
}

/** De laatst opgeslagen realistische tijd. Is die er niet, hoort die bij een ander doel of is die verlopen, dan wordt hij berekend. */
export function haalRealistisch(db: Db, schaatserId: number, afstand: number, basis: Basis, nu = vandaag()): number | null {
  const { doelId } = waarvoor(db, schaatserId, afstand, nu)
  const laatste = db.select().from(realistischDoel).where(opAfstand(schaatserId, afstand)).orderBy(desc(realistischDoel.id)).get()
  return laatste && laatste.doelId === doelId && laatste.berekendTot >= nu ? laatste.realistischeTijd : berekenRealistisch(db, schaatserId, afstand, basis, nu)
}

/** Voert iets uit dat resultaten kan veranderen en rekent daarna opnieuw voor de afstanden waar iets veranderde. */
export function metHerberekening<T>(db: Db, schaatserId: number, doe: () => T): T {
  const voor = basisPerAfstand(db, schaatserId)
  const uitkomst = doe()
  const na = basisPerAfstand(db, schaatserId)
  for (const [a, b] of na) {
    if (JSON.stringify(b) !== JSON.stringify(voor.get(a))) berekenRealistisch(db, schaatserId, a, na)
  }
  return uitkomst
}
