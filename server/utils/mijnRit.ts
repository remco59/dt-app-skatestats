import { and, eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { rit } from '../database/schema'

/** De rit uit de url, alleen als die van de ingelogde schaatser is. */
export async function vereisMijnRit(event: H3Event) {
  const g = await vereisRol(event, 'schaatser')
  const r = useDb().select().from(rit).where(and(eq(rit.id, Number(getRouterParam(event, 'id'))), eq(rit.schaatserId, g.id))).get()
  if (!r) throw createError({ statusCode: 404, message: 'Deze wedstrijd bestaat niet.' })
  return r
}
