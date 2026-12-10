import { and, desc, eq, inArray } from 'drizzle-orm'
import { gebruiker, rit, volgt } from '../../database/schema'

// Scherm 8a: de favorieten en hun laatste resultaten.
export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'supporter')
  const db = useDb()
  const schaatsers = db.select({ id: volgt.schaatserId }).from(volgt).where(eq(volgt.volgerId, g.id)).all()
    .map(v => openbareSchaatser(db, v.id)).filter(s => !!s)
    .sort((a, b) => a.naam.localeCompare(b.naam, 'nl'))
    .map(s => ({ id: s.id, naam: s.naam, slug: s.slug, laatste: laatsteResultaat(db, s.id) }))
  const ids = schaatsers.map(s => s.id)
  const resultaten = ids.length
    ? db.select({ id: rit.id, schaatserId: rit.schaatserId, voornaam: gebruiker.voornaam, achternaam: gebruiker.achternaam, naam: rit.naam, afstand: rit.afstand, tijd: rit.eindtijd, datum: rit.datum })
        .from(rit).innerJoin(gebruiker, eq(gebruiker.id, rit.schaatserId))
        .where(and(inArray(rit.schaatserId, ids), eq(rit.status, 'gereden'))).orderBy(desc(rit.datum), desc(rit.id)).limit(20).all()
        .map(({ voornaam, achternaam, ...r }) => ({ ...r, schaatser: naamVan({ voornaam, achternaam }) }))
    : []
  return { schaatsers, resultaten }
})
