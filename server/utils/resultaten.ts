import { and, eq, isNotNull } from 'drizzle-orm'
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import * as schema from '../database/schema'
import type { SsrResultaat } from './ssr'

const { rit, schaatser } = schema

/**
 * Verwerkt opgehaalde resultaten van één schaatser (ADR-010).
 * - Al bekend (zelfde wedstrijd en rit): alleen een gecorrigeerde tijd wordt overgenomen.
 * - Precies één geplande rit op die datum en afstand: het resultaat wordt daaraan gekoppeld.
 * - Is het onduidelijk, dan wordt het een losse rit met een verwijzing; de schaatser beslist later.
 */
export function verwerkResultaten(db: BetterSQLite3Database<typeof schema>, schaatserId: number, resultaten: SsrResultaat[]) {
  return db.transaction((tx) => {
    const ritten = tx.select().from(rit).where(eq(rit.schaatserId, schaatserId)).all()
    const bekend = new Map(ritten.filter(r => r.ssrRitId).map(r => [`${r.ssrWedstrijdId}-${r.ssrRitId}`, r]))
    const uniek = new Map(resultaten.map(r => [`${r.wedstrijdId}-${r.ritId}`, r]))
    const nieuw = [...uniek].filter(([sleutel]) => !bekend.has(sleutel)).map(([, r]) => r)

    for (const [sleutel, r] of uniek) {
      const oud = bekend.get(sleutel)
      if (oud && oud.eindtijd !== r.tijd) tx.update(rit).set({ eindtijd: r.tijd }).where(eq(rit.id, oud.id)).run()
    }
    for (const r of nieuw) {
      const ssr = { bron: 'ssr', status: 'gereden', eindtijd: r.tijd, ssrWedstrijdId: r.wedstrijdId, ssrRitId: r.ritId } as const
      const zelfde = (x: { datum: string, afstand: number }) => x.datum === r.datum && x.afstand === r.afstand
      const kandidaten = ritten.filter(x => !x.ssrRitId && zelfde(x))
      const [kandidaat] = kandidaten
      if (kandidaat?.status === 'gepland' && kandidaten.length === 1 && nieuw.filter(zelfde).length === 1) {
        tx.update(rit).set({ ...ssr, ssrNaam: r.naam, wasStatus: 'gepland' }).where(eq(rit.id, kandidaat.id)).run()
      }
      else {
        tx.insert(rit).values({ ...ssr, schaatserId, aangemaaktDoor: schaatserId, naam: r.naam, datum: r.datum, afstand: r.afstand, locatie: r.locatie || null, mogelijkZelfdeAlsId: kandidaat?.id }).run()
      }
    }
    return nieuw.length
  })
}

let bezig = false

/** Haalt voor alle gekoppelde schaatsers de resultaten op (K9). Eén mislukte schaatser houdt de rest niet tegen. */
export async function haalAlleResultaten() {
  if (bezig) return
  bezig = true
  try {
    const db = useDb()
    const perProfiel = new Map<string, number[]>()
    for (const s of db.select().from(schaatser).where(isNotNull(schaatser.ssrSkaterId)).all())
      perProfiel.set(s.ssrSkaterId!, [...perProfiel.get(s.ssrSkaterId!) ?? [], s.gebruikerId])
    for (const [ssrId, schaatsers] of perProfiel) {
      try { await haalResultaten(ssrId, schaatsers) }
      catch (e) { console.error(`Resultaten ophalen mislukt voor SSR-profiel ${ssrId}:`, (e as Error).message) }
    }
  }
  finally { bezig = false }
}

export async function haalResultaten(ssrId: string, schaatsers: number[]) {
  const db = useDb()
  const resultaten = await haalSsrResultaten(ssrId)
  let aantal = 0
  for (const id of schaatsers) {
    // Tijdens het ophalen kan iemand een ander profiel hebben gekozen.
    const nog = db.select().from(schaatser).where(and(eq(schaatser.gebruikerId, id), eq(schaatser.ssrSkaterId, ssrId))).get()
    if (nog) aantal += metHerberekening(db, id, () => verwerkResultaten(db, id, resultaten))
    // Tussentijden zijn een extraatje: lukt het ophalen niet, dan komt het bij de volgende ronde.
    if (nog) await vulTussentijden(db, id).catch(e => console.error(`Tussentijden ophalen mislukt voor gebruiker ${id}:`, (e as Error).message))
  }
  return aantal
}
