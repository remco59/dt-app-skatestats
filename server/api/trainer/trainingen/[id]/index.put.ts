import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const { t } = await vereisTrainingVanTrainer(event)
  wijzigInhoud(useDb(), t.id, await leesInvoer(event, z.object(zInhoud)))
  return { ok: true }
})
