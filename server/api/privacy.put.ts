import { z } from 'zod'

const aanUit = z.boolean()
const vorm = z.object({ instellingen: z.object({ doeltijd: aanUit, realistische_tijd: aanUit, geboortedatum: aanUit, land: aanUit, trainer: aanUit }) })

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const { instellingen } = await leesInvoer(event, vorm)
  zetInstellingen(useDb(), g.id, instellingen)
  return { ok: true }
})
