import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const { trainerId, t } = await vereisTrainingVanTrainer(event)
  const v = await leesInvoer(event, z.object(zToewijzen))
  vereisGekoppeld(trainerId, v.plannen.map(p => p.schaatserId))
  wijsToe(useDb(), t.id, naarPlannen(v.plannen), v.weken)
  return { ok: true }
})
