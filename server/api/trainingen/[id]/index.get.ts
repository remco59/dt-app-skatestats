import { eq } from 'drizzle-orm'
import { trainingstoewijzing } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const t = await vereisMijnTraining(event)
  const db = useDb()
  return {
    ...t,
    onderdelen: onderdelenVan(db, t.trainingId),
    // Alleen voor de maker: op hoeveel dagen deze training staat (bij herhalen).
    aantal: t.eigen ? db.select().from(trainingstoewijzing).where(eq(trainingstoewijzing.trainingId, t.trainingId)).all().length : 1,
  }
})
