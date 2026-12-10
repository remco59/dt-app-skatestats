import { and, asc, eq } from 'drizzle-orm'
import { rit, tussentijd } from '../../../../../database/schema'

export default defineEventHandler(async (event) => {
  const { schaatser } = await vereisMijnSchaatser(event)
  const db = useDb()
  const r = db.select().from(rit).where(and(eq(rit.id, Number(getRouterParam(event, 'rit'))), eq(rit.schaatserId, schaatser.id))).get()
  if (!r) throw createError({ statusCode: 404, message: 'Deze wedstrijd bestaat niet.' })
  return {
    naam: r.naam, datum: r.datum, afstand: r.afstand, locatie: r.locatie, bron: r.bron, eindtijd: r.eindtijd,
    tussentijden: db.select().from(tussentijd).where(eq(tussentijd.ritId, r.id)).orderBy(asc(tussentijd.volgnummer)).all().map(t => t.tijd),
  }
})
