import { between } from 'drizzle-orm'
import { z } from 'zod'
import { trainingstoewijzing } from '../../database/schema'

// De trainingen van één week, vanaf maandag.
export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const week = z.iso.date().safeParse(getQuery(event).week)
  const maandag = maandagVan(week.success ? week.data : vandaag())
  return toewijzingen(useDb(), g.id, between(trainingstoewijzing.datum, maandag, plusDagen(maandag, 6)))
})
