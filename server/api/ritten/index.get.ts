import { and, asc, desc, eq } from 'drizzle-orm'
import { rit } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const lijst = (status: 'gepland' | 'gereden') => useDb()
    .select({ id: rit.id, naam: rit.naam, datum: rit.datum, afstand: rit.afstand, locatie: rit.locatie, bron: rit.bron, eindtijd: rit.eindtijd, vraag: rit.mogelijkZelfdeAlsId })
    .from(rit).where(and(eq(rit.schaatserId, g.id), eq(rit.status, status)))
    .orderBy(status === 'gepland' ? asc(rit.datum) : desc(rit.datum), desc(rit.id)).all()
  return { gepland: lijst('gepland'), gereden: lijst('gereden') }
})
