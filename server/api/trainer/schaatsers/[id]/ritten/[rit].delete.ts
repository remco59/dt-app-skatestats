import { and, eq } from 'drizzle-orm'
import { rit } from '../../../../../database/schema'

// Een trainer kan alleen geplande wedstrijden verwijderen, geen resultaten.
export default defineEventHandler(async (event) => {
  const { schaatser } = await vereisMijnSchaatser(event)
  const r = useDb().delete(rit).where(and(eq(rit.id, Number(getRouterParam(event, 'rit'))), eq(rit.schaatserId, schaatser.id), eq(rit.status, 'gepland'))).run()
  if (!r.changes) throw createError({ statusCode: 404, message: 'Deze geplande wedstrijd bestaat niet.' })
  return { ok: true }
})
