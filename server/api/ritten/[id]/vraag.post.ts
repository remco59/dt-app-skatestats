import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const r = await vereisMijnRit(event)
  const { ja } = await leesInvoer(event, z.object({ ja: z.boolean() }))
  const db = useDb()
  return { id: metHerberekening(db, r.schaatserId, () => beantwoordVraag(db, r, ja)) }
})
