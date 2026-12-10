import { z } from 'zod'
import { volgt } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'supporter')
  const { schaatserId } = await leesInvoer(event, z.object({ schaatserId: z.int().positive() }))
  const db = useDb()
  if (schaatserId === g.id || !openbareSchaatser(db, schaatserId)) throw createError({ statusCode: 404, message: 'Deze schaatser bestaat niet.' })
  db.insert(volgt).values({ volgerId: g.id, schaatserId }).onConflictDoNothing().run()
  return { ok: true }
})
