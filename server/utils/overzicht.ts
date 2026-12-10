import { and, asc, desc, eq, gte, min } from 'drizzle-orm'
import { doel, rit, training, trainingstoewijzing } from '../database/schema'

/** Wat een schaatser op het dashboard ziet; de trainer ziet hetzelfde. */
export function overzichtVan(schaatserId: number, aantalResultaten = 5) {
  const db = useDb()
  const gereden = and(eq(rit.schaatserId, schaatserId), eq(rit.status, 'gereden'))
  const beste = db.select({ afstand: rit.afstand, tijd: min(rit.eindtijd) }).from(rit).where(gereden).groupBy(rit.afstand).all()
  // Het laatst gestelde doel per afstand is het huidige (ADR-016).
  const doelen = new Map(db.select().from(doel).where(eq(doel.schaatserId, schaatserId)).orderBy(asc(doel.id)).all().map(x => [x.afstand, x.doeltijd]))
  return {
    afstanden: AFSTANDEN.filter(a => doelen.has(a) || beste.some(b => b.afstand === a))
      .map(a => ({ afstand: a, doel: doelen.get(a) ?? null, beste: beste.find(b => b.afstand === a)?.tijd ?? null })),
    resultaten: db.select({ id: rit.id, afstand: rit.afstand, tijd: rit.eindtijd, datum: rit.datum, naam: rit.naam, bron: rit.bron })
      .from(rit).where(gereden).orderBy(desc(rit.datum), desc(rit.id)).limit(aantalResultaten).all(),
    wedstrijden: db.select({ id: rit.id, naam: rit.naam, datum: rit.datum, afstand: rit.afstand, locatie: rit.locatie })
      .from(rit).where(and(eq(rit.schaatserId, schaatserId), eq(rit.status, 'gepland'), gte(rit.datum, vandaag()))).orderBy(asc(rit.datum)).all(),
    trainingen: db.select({ id: trainingstoewijzing.id, naam: training.naam, datum: trainingstoewijzing.datum })
      .from(trainingstoewijzing).innerJoin(training, eq(training.id, trainingstoewijzing.trainingId))
      .where(and(eq(trainingstoewijzing.schaatserId, schaatserId), eq(trainingstoewijzing.status, 'open'))).orderBy(asc(trainingstoewijzing.datum)).all(),
  }
}
