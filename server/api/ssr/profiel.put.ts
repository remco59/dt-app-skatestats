import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { rit, schaatser } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const { skaterId, land } = await leesInvoer(event, z.object({ skaterId: z.int().positive().max(1e9), land: z.string().regex(/^[A-Z]{3}$/).nullish() }))
  telPoging(`ssr:${g.id}`, 30, 10)
  const ssrId = String(skaterId)
  const db = useDb()
  metHerberekening(db, g.id, () => db.transaction((tx) => {
    const oud = tx.select().from(schaatser).where(eq(schaatser.gebruikerId, g.id)).get()
    // Bij een ander profiel horen de eerder opgehaalde resultaten niet meer bij deze schaatser.
    if (oud?.ssrSkaterId && oud.ssrSkaterId !== ssrId) tx.delete(rit).where(and(eq(rit.schaatserId, g.id), eq(rit.bron, 'ssr'))).run()
    tx.update(schaatser).set({ ssrSkaterId: ssrId, ...land ? { land } : {} }).where(eq(schaatser.gebruikerId, g.id)).run()
  }))
  // Lukt het ophalen nu niet, dan komt het vanzelf bij de volgende ronde.
  const aantal = await haalResultaten(ssrId, [g.id]).catch(() => null)
  return { aantal }
})
