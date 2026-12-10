import { and, eq } from 'drizzle-orm'
import { training } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisMaker(event)
  const r = useDb().delete(training).where(and(eq(training.id, Number(getRouterParam(event, 'id'))), eq(training.isTemplate, true), eq(training.eigenaarId, g.id))).run()
  if (!r.changes) throw createError({ statusCode: 404, message: 'Dit template bestaat niet.' })
  return { ok: true }
})
