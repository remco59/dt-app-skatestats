import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { gebruiker } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const v = await leesInvoer(event, z.object({ token: zToken, wachtwoord: zWachtwoord }))
  const wachtwoordHash = await hashPassword(v.wachtwoord)
  const id = gebruikToken(v.token, 'herstel')
  if (!id) throw createError({ statusCode: 410, message: 'Deze link werkt niet meer.' })
  // De link kwam via de mail, dus het e-mailadres is daarmee ook bevestigd.
  useDb().update(gebruiker).set({ wachtwoordHash, emailGeverifieerd: true }).where(eq(gebruiker.id, id)).run()
  await clearUserSession(event)
  return { ok: true }
})
