// Een rol toevoegen (scherm 16). Weghalen kan niet (ADR-012).
import { z } from 'zod'
import { schaatser, supporter, trainer } from '../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisGebruiker(event)
  const { rol } = await leesInvoer(event, z.object({ rol: z.enum(ROLLEN, 'Kies een rol.') }))
  if (g.rollen.includes(rol)) throw veldFout({ rol: 'Deze rol heb je al.' })
  if (rol === 'schaatser') {
    const { geboortedatum } = await leesInvoer(event, z.object({ geboortedatum: zGeboortedatum }))
    useDb().insert(schaatser).values({ gebruikerId: g.id, geboortedatum }).run()
  }
  else useDb().insert(rol === 'trainer' ? trainer : supporter).values({ gebruikerId: g.id }).run()
  await startSessie(event, g, rol)
  return { ok: true }
})
