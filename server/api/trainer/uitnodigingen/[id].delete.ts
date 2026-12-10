import { and, eq } from 'drizzle-orm'
import { uitnodiging } from '../../../database/schema'

// Intrekken: de link werkt daarna niet meer, de uitnodiging blijft zichtbaar onder Eerder.
export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'trainer')
  const db = useDb()
  const u = db.select().from(uitnodiging).where(and(eq(uitnodiging.id, Number(getRouterParam(event, 'id'))), eq(uitnodiging.trainerId, g.id))).get()
  if (!u || uitnodigingStatus(u) !== 'open') throw createError({ statusCode: 404, message: 'Deze uitnodiging is niet meer open.' })
  db.update(uitnodiging).set({ ingetrokkenOp: new Date() }).where(eq(uitnodiging.id, u.id)).run()
  return { ok: true }
})
