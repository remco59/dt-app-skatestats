// Wisselen van rol (K44).
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const g = await vereisGebruiker(event)
  const { rol } = await leesInvoer(event, z.object({ rol: z.enum(ROLLEN) }))
  if (!g.rollen.includes(rol)) throw createError({ statusCode: 403, message: 'Deze rol heb je niet.' })
  await startSessie(event, g, rol)
  return { ok: true }
})
