import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const r = await vereisMijnRit(event)
  const { ja } = await leesInvoer(event, z.object({ ja: z.boolean() }))
  return { id: beantwoordVraag(useDb(), r, ja) }
})
