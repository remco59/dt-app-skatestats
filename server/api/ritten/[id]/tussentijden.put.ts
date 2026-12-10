import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { tussentijd } from '../../../database/schema'

// Doorlopende tijden sinds de start, zonder de finish (K38). Een lege lijst wist ze.
export default defineEventHandler(async (event) => {
  const r = await vereisMijnRit(event)
  const { tijden } = await leesInvoer(event, z.object({ tijden: z.array(z.string().max(20)).max(30) }))
  const punten = meetpunten(r.afstand)
  if (r.status !== 'gereden' || punten.length < 2) throw createError({ statusCode: 400, message: 'Bij deze wedstrijd horen geen tussentijden.' })

  const velden: Record<string, string> = {}
  const gelezen = tijden.map(leesTijd)
  if (tijden.length) {
    if (tijden.length !== punten.length - 1) throw createError({ statusCode: 400, message: 'Vul alle tussentijden in.' })
    gelezen.forEach((t, i) => {
      if (!t) velden[i] = 'Vul een tijd in, bijvoorbeeld 47.65.'
      else if (t <= (gelezen[i - 1] ?? 0)) velden[i] = 'Moet later zijn dan het vorige punt.'
      else if (t >= r.eindtijd!) velden[i] = `Moet sneller zijn dan je eindtijd (${toonTijd(r.eindtijd!)}).`
    })
    if (Object.keys(velden).length) throw veldFout(velden)
  }
  useDb().transaction((tx) => {
    tx.delete(tussentijd).where(eq(tussentijd.ritId, r.id)).run()
    gelezen.forEach((tijd, i) => tx.insert(tussentijd).values({ ritId: r.id, volgnummer: i + 1, tijd: tijd! }).run())
  })
  return { ok: true }
})
