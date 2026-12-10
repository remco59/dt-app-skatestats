import { and, asc, eq } from 'drizzle-orm'
import { gebruiker, rit, tussentijd } from '../../../../database/schema'

// Een gereden rit is openbaar (ADR-006, ADR-021). Bij een SSR-wedstrijd staan ook de andere deelnemers met een account erbij (8b, ADR-026).
export default defineEventHandler(async (event) => {
  const db = useDb()
  const s = openbareSchaatser(db, Number(getRouterParam(event, 'id')))
  const r = s && db.select().from(rit).where(and(eq(rit.id, Number(getRouterParam(event, 'rit'))), eq(rit.schaatserId, s.id), eq(rit.status, 'gereden'))).get()
  if (!s || !r) throw createError({ statusCode: 404, message: 'Deze wedstrijd bestaat niet.' })
  const deelnemers = r.ssrWedstrijdId === null
    ? []
    : db.select({ ritId: rit.id, id: gebruiker.id, voornaam: gebruiker.voornaam, achternaam: gebruiker.achternaam, tijd: rit.eindtijd }).from(rit)
        .innerJoin(gebruiker, eq(gebruiker.id, rit.schaatserId))
        .where(and(eq(rit.ssrWedstrijdId, r.ssrWedstrijdId), eq(rit.afstand, r.afstand), eq(rit.status, 'gereden'), eq(gebruiker.emailGeverifieerd, true)))
        .orderBy(asc(rit.eindtijd)).all()
        .filter((d, i, a) => a.findIndex(x => x.id === d.id) === i)
        .map(d => ({ ritId: d.ritId, naam: naamVan(d), slug: slugVan(naamVan(d), d.id), tijd: d.tijd! }))
  return {
    schaatser: s.naam, slug: s.slug,
    naam: r.naam, datum: r.datum, afstand: r.afstand, locatie: r.locatie, bron: r.bron, eindtijd: r.eindtijd,
    tussentijden: db.select().from(tussentijd).where(eq(tussentijd.ritId, r.id)).orderBy(asc(tussentijd.volgnummer)).all().map(t => t.tijd),
    deelnemers,
  }
})
