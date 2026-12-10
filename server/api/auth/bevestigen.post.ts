import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { gebruiker } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const { token } = await leesInvoer(event, z.object({ token: zToken }))
  const id = gebruikToken(token, 'verificatie')
  if (!id) throw createError({ statusCode: 410, message: 'Deze link werkt niet meer.' })
  useDb().update(gebruiker).set({ emailGeverifieerd: true }).where(eq(gebruiker.id, id)).run()
  return { ok: true }
})
