import { and, eq } from 'drizzle-orm'
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import * as schema from '../database/schema'

const { rit, tussentijd } = schema
type Db = BetterSQLite3Database<typeof schema>
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
type Rit = typeof rit.$inferSelect

/** Koppelt een los SSR-resultaat aan een eigen rit (gepland of zelf ingevoerd). Het losse resultaat verdwijnt. */
export function koppelResultaat(tx: Tx, los: Rit, doel: Rit) {
  const heeftTijden = tx.select().from(tussentijd).where(eq(tussentijd.ritId, doel.id)).get()
  if (!heeftTijden) tx.update(tussentijd).set({ ritId: doel.id }).where(eq(tussentijd.ritId, los.id)).run()
  tx.delete(rit).where(eq(rit.id, los.id)).run() // eerst weg: wedstrijd en rit van SSR zijn uniek
  tx.update(rit).set({
    bron: 'ssr', status: 'gereden', eindtijd: los.eindtijd, ssrWedstrijdId: los.ssrWedstrijdId, ssrRitId: los.ssrRitId,
    ssrNaam: los.naam, wasStatus: doel.status, locatie: doel.locatie ?? los.locatie,
  }).where(eq(rit.id, doel.id)).run()
  // Andere resultaten kunnen nu niet meer dezelfde rit zijn.
  tx.update(rit).set({ mogelijkZelfdeAlsId: null }).where(eq(rit.mogelijkZelfdeAlsId, doel.id)).run()
}

/** Maakt een gekoppeld SSR-resultaat weer los; de eigen rit krijgt zijn oude status terug (K39). */
export function maakLos(tx: Tx, r: Rit): Rit {
  if (!r.wasStatus) return r // was al een los resultaat
  tx.update(rit).set({
    bron: 'handmatig', status: r.wasStatus, eindtijd: r.wasStatus === 'gepland' ? null : r.eindtijd,
    ssrWedstrijdId: null, ssrRitId: null, ssrNaam: null, wasStatus: null,
  }).where(eq(rit.id, r.id)).run()
  const los = tx.insert(rit).values({
    schaatserId: r.schaatserId, aangemaaktDoor: r.schaatserId, naam: r.ssrNaam ?? r.naam, datum: r.datum, afstand: r.afstand, locatie: r.locatie,
    bron: 'ssr', status: 'gereden', eindtijd: r.eindtijd, ssrWedstrijdId: r.ssrWedstrijdId, ssrRitId: r.ssrRitId,
  }).returning().get()
  tx.update(tussentijd).set({ ritId: los.id }).where(eq(tussentijd.ritId, r.id)).run()
  return los
}

/** Geplande ritten op dezelfde dag en afstand, waar dit resultaat bij kan horen. */
export function passendeRitten(tx: Tx | Db, r: Rit): Rit[] {
  return tx.select().from(rit).where(and(eq(rit.schaatserId, r.schaatserId), eq(rit.status, 'gepland'), eq(rit.datum, r.datum), eq(rit.afstand, r.afstand))).all()
}

/** Beantwoordt "Is dit jouw wedstrijd?" (scherm 7c). Geeft het id van de rit die overblijft. */
export function beantwoordVraag(db: Db, r: Rit, ja: boolean): number {
  return db.transaction((tx) => {
    const doel = r.mogelijkZelfdeAlsId ? tx.select().from(rit).where(eq(rit.id, r.mogelijkZelfdeAlsId)).get() : undefined
    if (ja && doel && !doel.ssrRitId) {
      koppelResultaat(tx, r, doel)
      return doel.id
    }
    tx.update(rit).set({ mogelijkZelfdeAlsId: null }).where(eq(rit.id, r.id)).run()
    return r.id
  })
}

/** Hangt een SSR-resultaat aan een andere geplande rit, of aan geen (scherm 13g). Undefined als die rit niet past. */
export function wijzigKoppeling(db: Db, r: Rit, geplandId: number | null): number | undefined {
  return db.transaction((tx) => {
    const doel = geplandId === null ? undefined : passendeRitten(tx, r).find(x => x.id === geplandId)
    if (geplandId !== null && !doel) return
    const los = maakLos(tx, r)
    tx.update(rit).set({ mogelijkZelfdeAlsId: null }).where(eq(rit.id, los.id)).run()
    if (!doel) return los.id
    koppelResultaat(tx, los, doel)
    return doel.id
  })
}
