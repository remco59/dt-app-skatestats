import { z } from 'zod'

const vorm = z.object({ ...zInhoud, ...zPlanning, weken: z.int().min(1).max(12).default(1), alsTemplate: z.boolean().default(false), gedeeld: z.boolean().default(false) })

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const v = await leesInvoer(event, vorm)
  return { id: maakTraining(useDb(), g.id, v, [{ schaatserId: g.id, datum: v.datum, tijd: v.tijd || null }], v.weken, v.alsTemplate ? { gedeeld: v.gedeeld } : undefined).toewijzingen[0]! }
})
