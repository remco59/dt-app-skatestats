import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { trainingstoewijzing } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const t = await vereisMijnTraining(event)
  const v = await leesInvoer(event, z.object(zPlanning))
  useDb().update(trainingstoewijzing).set({ datum: v.datum, tijd: v.tijd || null }).where(eq(trainingstoewijzing.id, t.id)).run()
  return { ok: true }
})
