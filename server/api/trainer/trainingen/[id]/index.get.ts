import { eq } from 'drizzle-orm'
import { training } from '../../../../database/schema'

export default defineEventHandler(async (event) => {
  const { trainerId, t } = await vereisTrainingVanTrainer(event)
  return {
    id: t.id, naam: t.naam, omschrijving: t.omschrijving, onderdelen: onderdelenVan(useDb(), t.id),
    toewijzingen: eigenToewijzingen(trainerId, eq(training.id, t.id)).map(x => ({ id: x.id, naam: naamVan(x), datum: x.datum, tijd: x.tijd, status: x.status })),
  }
})
