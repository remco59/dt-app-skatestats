import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const r = await vereisMijnRit(event)
  const { geplandId } = await leesInvoer(event, z.object({ geplandId: z.int().nullable() }))
  if (r.bron !== 'ssr') throw createError({ statusCode: 400, message: 'Dit is geen resultaat van SpeedSkatingResults.' })
  const db = useDb()
  const id = metHerberekening(db, r.schaatserId, () => wijzigKoppeling(db, r, geplandId))
  if (!id) throw createError({ statusCode: 400, message: 'Deze wedstrijd past niet bij het resultaat.' })
  return { id }
})
