import { and, asc, desc, eq, gte, isNotNull, min } from 'drizzle-orm'
import { doel, rit, schaatser, training, trainingstoewijzing } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const db = useDb()
  const gereden = and(eq(rit.schaatserId, g.id), eq(rit.status, 'gereden'))

  const beste = db.select({ afstand: rit.afstand, tijd: min(rit.eindtijd) }).from(rit).where(gereden).groupBy(rit.afstand).all()
  // Het laatst gestelde doel per afstand is het huidige (ADR-016).
  const doelen = new Map(db.select().from(doel).where(eq(doel.schaatserId, g.id)).orderBy(asc(doel.id)).all().map(x => [x.afstand, x.doeltijd]))
  const afstanden = AFSTANDEN.filter(a => doelen.has(a) || beste.some(b => b.afstand === a))
    .map(a => ({ afstand: a, doel: doelen.get(a) ?? null, beste: beste.find(b => b.afstand === a)?.tijd ?? null }))

  return {
    gekoppeld: !!db.select().from(schaatser).where(eq(schaatser.gebruikerId, g.id)).get()?.ssrSkaterId,
    afstanden,
    // Resultaten waarbij de app wil weten of het dezelfde rit is als een eigen rit
    vragen: db.select({ id: rit.id }).from(rit).where(and(gereden, isNotNull(rit.mogelijkZelfdeAlsId))).all().map(r => r.id),
    resultaten: db.select({ id: rit.id, afstand: rit.afstand, tijd: rit.eindtijd, datum: rit.datum, naam: rit.naam, bron: rit.bron })
      .from(rit).where(gereden).orderBy(desc(rit.datum), desc(rit.id)).limit(5).all(),
    wedstrijd: db.select({ id: rit.id, naam: rit.naam, datum: rit.datum, afstand: rit.afstand, locatie: rit.locatie })
      .from(rit).where(and(eq(rit.schaatserId, g.id), eq(rit.status, 'gepland'), gte(rit.datum, vandaag()))).orderBy(asc(rit.datum)).get() ?? null,
    trainingen: db.select({ id: trainingstoewijzing.id, naam: training.naam, datum: trainingstoewijzing.datum })
      .from(trainingstoewijzing).innerJoin(training, eq(training.id, trainingstoewijzing.trainingId))
      .where(and(eq(trainingstoewijzing.schaatserId, g.id), eq(trainingstoewijzing.status, 'open'))).orderBy(asc(trainingstoewijzing.datum)).limit(5).all(),
  }
})
