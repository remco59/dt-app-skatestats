// Stuurt een nieuwe bevestigings- of herstellink. Antwoordt altijd hetzelfde, zodat niemand kan uitvinden wie een account heeft.
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { gebruiker } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const v = await leesInvoer(event, z.object({ email: zEmail, soort: z.enum(['verificatie', 'herstel']) }))
  telPoging(`mail:${getRequestIP(event)}`, 20, 60)
  telPoging(`mail:${v.email}`, 5, 60)
  const g = useDb().select().from(gebruiker).where(eq(gebruiker.email, v.email)).get()
  if (g && v.soort === 'herstel') stuurHerstel(g)
  else if (g && !g.emailGeverifieerd) stuurVerificatie(g)
  return { ok: true }
})
