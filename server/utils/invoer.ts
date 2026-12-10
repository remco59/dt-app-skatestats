import type { H3Event } from 'h3'
import { z } from 'zod'

export const veldFout = (velden: Record<string, string>) =>
  createError({ statusCode: 400, message: 'Niet alles is goed ingevuld.', data: { velden } })

/** Leest en controleert de invoer. Bij een fout krijgt de pagina per veld een melding. */
export async function leesInvoer<T extends z.ZodType>(event: H3Event, vorm: T): Promise<z.output<T>> {
  const uitkomst = vorm.safeParse(await readBody(event).catch(() => ({})))
  if (uitkomst.success) return uitkomst.data
  const velden: Record<string, string> = {}
  for (const i of uitkomst.error.issues) velden[String(i.path[0] ?? 'algemeen')] ??= i.message
  throw veldFout(velden)
}

const verplicht = 'Vul dit in.'
export const zTekst = (max = 60) => z.string({ error: verplicht }).trim().min(1, verplicht).max(max, `Maximaal ${max} tekens.`)
export const zEmail = z.string({ error: verplicht }).trim().toLowerCase().max(200).pipe(z.email('Dit is geen geldig e-mailadres.'))
export const zWachtwoord = z.string({ error: verplicht }).min(8, 'Minimaal 8 tekens.').max(200, 'Maximaal 200 tekens.')
export const zToken = z.string().min(1).max(200)
export const zGeboortedatum = z.iso.date('Vul je geboortedatum in.')
  .refine(d => leeftijd(d) < 120, 'Controleer je geboortedatum.')
  .refine(d => leeftijd(d) >= MINIMUMLEEFTIJD, `Je moet ${MINIMUMLEEFTIJD} jaar of ouder zijn.`)
