import { and, asc, eq, or } from 'drizzle-orm'
import { training } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisMaker(event)
  const db = useDb()
  return db.select().from(training).where(and(eq(training.isTemplate, true), or(eq(training.gedeeld, true), eq(training.eigenaarId, g.id))))
    .orderBy(asc(training.naam), asc(training.id)).all()
    .map(t => ({
      id: t.id, naam: t.naam, omschrijving: t.omschrijving, gedeeld: t.gedeeld,
      soort: t.eigenaarId === null ? 'SkateStats' as const : t.eigenaarId === g.id ? 'Eigen' as const : 'Gedeeld' as const,
      onderdelen: onderdelenVan(db, t.id),
    }))
})
