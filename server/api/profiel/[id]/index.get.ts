import { and, eq } from 'drizzle-orm'
import { volgt } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const p = openbaarProfiel(db, Number(getRouterParam(event, 'id')))
  if (!p) throw createError({ statusCode: 404, message: 'Deze schaatser bestaat niet.' })
  // Een supporter ziet of de schaatser al favoriet is.
  const { user } = await getUserSession(event)
  const favoriet = user?.rollen.includes('supporter') && user.id !== p.id
    ? !!db.select().from(volgt).where(and(eq(volgt.volgerId, user.id), eq(volgt.schaatserId, p.id))).get()
    : null
  return { ...p, favoriet }
})
