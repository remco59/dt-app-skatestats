import { asc, eq } from 'drizzle-orm'
import { rit, tussentijd } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const r = await vereisMijnRit(event)
  const db = useDb()
  const kort = (x: typeof r) => ({ id: x.id, naam: x.naam, datum: x.datum, afstand: x.afstand, locatie: x.locatie, status: x.status })
  const kandidaat = r.mogelijkZelfdeAlsId ? db.select().from(rit).where(eq(rit.id, r.mogelijkZelfdeAlsId)).get() : undefined
  return {
    ...kort(r),
    bron: r.bron,
    eindtijd: r.eindtijd,
    gekoppeld: !!r.wasStatus,
    tussentijden: db.select().from(tussentijd).where(eq(tussentijd.ritId, r.id)).orderBy(asc(tussentijd.volgnummer)).all().map(t => t.tijd),
    kandidaat: kandidaat ? kort(kandidaat) : null,
    passend: r.bron === 'ssr' ? passendeRitten(db, r).map(kort) : [],
  }
})
