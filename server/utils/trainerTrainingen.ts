import { and, asc, between, eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { z } from 'zod'
import { gebruiker, koppeling, training, trainingstoewijzing } from '../database/schema'

/** Toewijzingen van de trainingen van deze trainer, alleen van schaatsers met een actieve koppeling. */
export function eigenToewijzingen(trainerId: number, ...voorwaarden: Parameters<typeof and>) {
  return useDb().select({ id: trainingstoewijzing.id, trainingId: training.id, naam: training.naam, schaatserId: gebruiker.id, voornaam: gebruiker.voornaam, achternaam: gebruiker.achternaam, datum: trainingstoewijzing.datum, tijd: trainingstoewijzing.tijd, status: trainingstoewijzing.status })
    .from(trainingstoewijzing)
    .innerJoin(training, and(eq(training.id, trainingstoewijzing.trainingId), eq(training.eigenaarId, trainerId)))
    .innerJoin(koppeling, and(eq(koppeling.schaatserId, trainingstoewijzing.schaatserId), eq(koppeling.trainerId, trainerId), eq(koppeling.status, 'actief')))
    .innerJoin(gebruiker, eq(gebruiker.id, trainingstoewijzing.schaatserId))
    .where(and(...voorwaarden)).orderBy(asc(trainingstoewijzing.datum), asc(trainingstoewijzing.tijd), asc(gebruiker.voornaam)).all()
}

/** Het weekoverzicht: per dag elke training één keer (scherm 5e). */
export function weekVan(trainerId: number, maandag: string) {
  const groepen = new Map<string, { trainingId: number, naam: string, datum: string, namen: string[], gedaan: number }>()
  for (const t of eigenToewijzingen(trainerId, between(trainingstoewijzing.datum, maandag, plusDagen(maandag, 6)))) {
    const sleutel = `${t.trainingId}-${t.datum}`
    const groep = groepen.get(sleutel) ?? { trainingId: t.trainingId, naam: t.naam, datum: t.datum, namen: [], gedaan: 0 }
    groep.namen.push(t.voornaam)
    if (t.status === 'afgevinkt') groep.gedaan++
    groepen.set(sleutel, groep)
  }
  return [...groepen.values()]
}

/** Eigen trainingen zonder gekoppelde schaatser; de eigenaar blijft die zien (ADR-004). Trainingen als schaatser voor zichzelf horen hier niet bij. */
export function zonderSchaatser(trainerId: number) {
  const db = useDb()
  const zichtbaar = new Set(eigenToewijzingen(trainerId).map(t => t.trainingId))
  const voorZichzelf = new Set(db.select().from(trainingstoewijzing).where(eq(trainingstoewijzing.schaatserId, trainerId)).all().map(t => t.trainingId))
  return db.select({ trainingId: training.id, naam: training.naam }).from(training)
    .where(and(eq(training.eigenaarId, trainerId), eq(training.isTemplate, false))).all()
    .filter(t => !zichtbaar.has(t.trainingId) && !voorZichzelf.has(t.trainingId))
}

/** De training uit de url, alleen als die van de ingelogde trainer is. */
export async function vereisTrainingVanTrainer(event: H3Event) {
  const g = await vereisRol(event, 'trainer')
  const t = useDb().select().from(training).where(and(eq(training.id, Number(getRouterParam(event, 'id'))), eq(training.eigenaarId, g.id), eq(training.isTemplate, false))).get()
  if (!t) throw createError({ statusCode: 404, message: 'Deze training bestaat niet.' })
  return { trainerId: g.id, t }
}

export const zToewijzen = {
  weken: z.int().min(1).max(12).default(1),
  plannen: z.array(z.object({ schaatserId: z.int(), ...zPlanning })).min(1, 'Kies een schaatser.').max(100),
}
export const naarPlannen = (p: { schaatserId: number, datum: string, tijd: string }[]): Plan[] => p.map(x => ({ ...x, tijd: x.tijd || null }))
