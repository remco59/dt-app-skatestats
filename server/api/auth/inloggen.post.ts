import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { gebruiker } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const v = await leesInvoer(event, z.object({ gebruikersnaam: zTekst(30).toLowerCase(), wachtwoord: z.string({ error: 'Vul dit in.' }).min(1, 'Vul dit in.').max(200) }))
  const sleutel = `inloggen:${getRequestIP(event)}:${v.gebruikersnaam}`
  telPoging(sleutel, 10, 15)
  const g = useDb().select().from(gebruiker).where(eq(gebruiker.gebruikersnaam, v.gebruikersnaam)).get()
  if (!g || !await verifyPassword(g.wachtwoordHash, v.wachtwoord))
    throw createError({ statusCode: 401, message: 'Gebruikersnaam of wachtwoord klopt niet.' })
  if (!g.emailGeverifieerd) // K43
    throw createError({ statusCode: 403, message: 'Bevestig eerst je e-mailadres.', data: { nietBevestigd: true, email: g.email } })
  wisPogingen(sleutel)
  await startSessie(event, g)
  return { ok: true }
})
