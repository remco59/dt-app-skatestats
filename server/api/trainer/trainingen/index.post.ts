import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'trainer')
  const v = await leesInvoer(event, z.object({ ...zInhoud, ...zToewijzen, alsTemplate: z.boolean().default(false), gedeeld: z.boolean().default(false) }))
  vereisGekoppeld(g.id, v.plannen.map(p => p.schaatserId))
  return { id: maakTraining(useDb(), g.id, v, naarPlannen(v.plannen), v.weken, v.alsTemplate ? { gedeeld: v.gedeeld } : undefined).trainingId }
})
