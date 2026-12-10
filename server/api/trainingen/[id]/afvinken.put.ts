import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { trainingstoewijzing } from '../../../database/schema'

// Afvinken kan altijd terug (K30).
export default defineEventHandler(async (event) => {
  const t = await vereisMijnTraining(event)
  const { gedaan } = await leesInvoer(event, z.object({ gedaan: z.boolean() }))
  useDb().update(trainingstoewijzing).set({ status: gedaan ? 'afgevinkt' : 'open', afgevinktOp: gedaan ? new Date() : null }).where(eq(trainingstoewijzing.id, t.id)).run()
  return { ok: true }
})
