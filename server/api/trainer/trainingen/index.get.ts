import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'trainer')
  const week = z.iso.date().safeParse(getQuery(event).week)
  return { week: weekVan(g.id, maandagVan(week.success ? week.data : vandaag())), zonderSchaatser: zonderSchaatser(g.id) }
})
