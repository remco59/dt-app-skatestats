import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const t = await vereisEigenTraining(event)
  wijzigInhoud(useDb(), t.trainingId, await leesInvoer(event, z.object(zInhoud)))
  return { ok: true }
})
