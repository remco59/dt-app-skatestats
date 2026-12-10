import { eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { z } from 'zod'
import { trainingstoewijzing } from '../database/schema'

/** De geplande training uit de url, alleen als die voor de ingelogde schaatser is. */
export async function vereisMijnTraining(event: H3Event) {
  const g = await vereisRol(event, 'schaatser')
  const [t] = toewijzingen(useDb(), g.id, eq(trainingstoewijzing.id, Number(getRouterParam(event, 'id'))))
  if (!t) throw createError({ statusCode: 404, message: 'Deze training bestaat niet.' })
  return t
}
/** Alleen de maker mag de inhoud wijzigen of de training verwijderen (ADR-005). */
export async function vereisEigenTraining(event: H3Event) {
  const t = await vereisMijnTraining(event)
  if (!t.eigen) throw createError({ statusCode: 403, message: 'Alleen de maker mag dit. Je kunt wel een kopie maken.' })
  return t
}
/** Templates zijn er voor schaatsers en trainers. */
export async function vereisMaker(event: H3Event) {
  const g = await vereisGebruiker(event)
  if (!g.rollen.includes('schaatser') && !g.rollen.includes('trainer')) throw createError({ statusCode: 403, message: 'Hiervoor heb je een andere rol nodig.' })
  return g
}

const zGetal = (max: number) => z.int().min(1).max(max).nullable()
export const zInhoud = {
  naam: zTekst(80),
  omschrijving: z.string().trim().max(1000, 'Maximaal 1000 tekens.').default(''),
  onderdelen: z.array(z.object({ naam: zTekst(80), herhalingen: zGetal(999), afstandM: zGetal(100000), duurS: zGetal(60000), rustS: zGetal(60000), rustM: zGetal(100000) })
    .refine(o => !(o.afstandM && o.duurS), 'Kies een afstand of een duur.')
    .refine(o => !(o.rustS && o.rustM), 'Kies rust als tijd of als afstand.')).max(30, 'Maximaal 30 onderdelen.'),
}
export const zPlanning = {
  datum: z.iso.date('Kies een datum.').refine(d => d >= '2000-01-01' && d <= plusDagen(vandaag(), 730), 'Kies een datum binnen 2 jaar.'),
  tijd: z.union([z.literal(''), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Vul een tijd in, bijvoorbeeld 18:00.')]).default(''),
}
