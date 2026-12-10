import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { trainingstoewijzing } from '../../../database/schema'

// Verplaatsen mag ook bij een training die de schaatser of een andere trainer maakte (T6).
export default defineEventHandler(async (event) => {
  const { t } = await vereisToewijzingVanSchaatser(event)
  const v = await leesInvoer(event, z.object(zPlanning))
  useDb().update(trainingstoewijzing).set({ datum: v.datum, tijd: v.tijd || null }).where(eq(trainingstoewijzing.id, t.id)).run()
  return { ok: true }
})
