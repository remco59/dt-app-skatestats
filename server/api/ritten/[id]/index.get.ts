import { and, asc, eq } from 'drizzle-orm'
import { rit, tussentijd } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const r = await vereisMijnRit(event)
  const db = useDb()
  const kort = (x: typeof r) => ({ id: x.id, naam: x.naam, datum: x.datum, afstand: x.afstand, locatie: x.locatie, status: x.status })
  const kandidaat = r.mogelijkZelfdeAlsId ? db.select().from(rit).where(eq(rit.id, r.mogelijkZelfdeAlsId)).get() : undefined
  const zelfdeAfstand = db.select({ id: rit.id, datum: rit.datum, afstand: rit.afstand, eindtijd: rit.eindtijd }).from(rit)
    .where(and(eq(rit.schaatserId, r.schaatserId), eq(rit.status, 'gereden'), eq(rit.afstand, r.afstand))).all()
  return {
    ...kort(r),
    records: berekenRecords(zelfdeAfstand).get(r.id) ?? null,
    bron: r.bron,
    eindtijd: r.eindtijd,
    gekoppeld: !!r.wasStatus,
    tussentijden: db.select().from(tussentijd).where(eq(tussentijd.ritId, r.id)).orderBy(asc(tussentijd.volgnummer)).all().map(t => t.tijd),
    kandidaat: kandidaat ? kort(kandidaat) : null,
    passend: r.bron === 'ssr' ? passendeRitten(db, r).map(kort) : [],
  }
})
