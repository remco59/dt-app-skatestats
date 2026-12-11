import { and, eq, isNotNull } from 'drizzle-orm'
import { rit, schaatser } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const db = useDb()
  const o = overzichtVan(g.id, 12)
  return {
    gekoppeld: !!db.select().from(schaatser).where(eq(schaatser.gebruikerId, g.id)).get()?.ssrSkaterId,
    // Resultaten waarbij de app wil weten of het dezelfde rit is als een eigen rit
    vragen: db.select({ id: rit.id }).from(rit).where(and(eq(rit.schaatserId, g.id), eq(rit.status, 'gereden'), isNotNull(rit.mogelijkZelfdeAlsId))).all().map(r => r.id),
    afstanden: o.afstanden,
    resultaten: o.resultaten,
    wedstrijd: o.wedstrijden[0] ?? null,
    trainingen: o.trainingen.slice(0, 5),
  }
})
