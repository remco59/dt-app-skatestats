import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { gebruiker, schaatser } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const v = await leesInvoer(event, z.object({ email: zEmail, wachtwoord: z.string({ error: 'Vul dit in.' }).min(1, 'Vul dit in.').max(200) }))
  const sleutel = `inloggen:${getRequestIP(event)}:${v.email}`
  telPoging(sleutel, 10, 15)
  const g = useDb().select().from(gebruiker).where(eq(gebruiker.email, v.email)).get()
  if (!g || !await verifyPassword(g.wachtwoordHash, v.wachtwoord))
    throw createError({ statusCode: 401, message: 'E-mailadres of wachtwoord klopt niet.' })
  if (!g.emailGeverifieerd) // K43
    throw createError({ statusCode: 403, message: 'Bevestig eerst je e-mailadres.', data: { nietBevestigd: true } })
  wisPogingen(sleutel)
  await startSessie(event, g)
  // Een schaatser zonder SSR-profiel gaat na het inloggen eerst naar scherm 9 (K23).
  const s = useDb().select().from(schaatser).where(eq(schaatser.gebruikerId, g.id)).get()
  return { ssrKoppelen: !!s && !s.ssrSkaterId }
})
