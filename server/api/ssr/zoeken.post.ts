import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const v = await leesInvoer(event, z.object({ voornaam: zTekst(), achternaam: zTekst() }))
  telPoging(`ssr:${g.id}`, 30, 10)
  return await zoekSsr(v.voornaam, v.achternaam).catch(() => {
    throw createError({ statusCode: 502, message: 'SpeedSkatingResults is nu niet bereikbaar. Probeer het later opnieuw.' })
  })
})
