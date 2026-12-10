import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { training } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisMaker(event)
  const { gedeeld } = await leesInvoer(event, z.object({ gedeeld: z.boolean() }))
  const r = useDb().update(training).set({ gedeeld }).where(and(eq(training.id, Number(getRouterParam(event, 'id'))), eq(training.isTemplate, true), eq(training.eigenaarId, g.id))).run()
  if (!r.changes) throw createError({ statusCode: 404, message: 'Dit template bestaat niet.' })
  return { ok: true }
})
