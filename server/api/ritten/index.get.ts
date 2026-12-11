import { and, asc, desc, eq } from 'drizzle-orm'
import { rit } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const lijst = (status: 'gepland' | 'gereden') => useDb()
    .select({ id: rit.id, naam: rit.naam, datum: rit.datum, afstand: rit.afstand, locatie: rit.locatie, bron: rit.bron, eindtijd: rit.eindtijd, vraag: rit.mogelijkZelfdeAlsId })
    .from(rit).where(and(eq(rit.schaatserId, g.id), eq(rit.status, status)))
    .orderBy(status === 'gepland' ? asc(rit.datum) : desc(rit.datum), desc(rit.id)).all()
  const gereden = lijst('gereden')
  const records = berekenRecords(gereden)
  return {
    gepland: lijst('gepland'),
    gereden: gereden.map((r) => {
      const x = records.get(r.id)
      return { ...r, pr: !!x?.pr, sb: !!x?.sb, verschil: x?.vorigePr && r.eindtijd !== null ? r.eindtijd - x.vorigePr.tijd : null }
    }),
  }
})
