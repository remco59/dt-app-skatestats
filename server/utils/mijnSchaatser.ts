import { eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { trainingstoewijzing } from '../database/schema'

const nietGevonden = () => createError({ statusCode: 404, message: 'Deze schaatser is niet (meer) aan je gekoppeld.' })

/** De schaatser uit de url, alleen met een actieve koppeling met de ingelogde trainer. */
export async function vereisMijnSchaatser(event: H3Event) {
  const g = await vereisRol(event, 'trainer')
  const s = schaatsersVan(useDb(), g.id).find(x => x.id === Number(getRouterParam(event, 'id')))
  if (!s) throw nietGevonden()
  return { trainerId: g.id, schaatser: s }
}
/** Controleert een lijst schaatsers uit een formulier. */
export function vereisGekoppeld(trainerId: number, ids: number[]) {
  const mijn = new Set(schaatsersVan(useDb(), trainerId).map(s => s.id))
  if (!ids.every(id => mijn.has(id))) throw veldFout({ schaatsers: 'Een van deze schaatsers is niet (meer) aan je gekoppeld.' })
}
/** Een geplande training van een gekoppelde schaatser (ook als de schaatser die zelf maakte). */
export async function vereisToewijzingVanSchaatser(event: H3Event) {
  const g = await vereisRol(event, 'trainer')
  const db = useDb()
  const t = db.select().from(trainingstoewijzing).where(eq(trainingstoewijzing.id, Number(getRouterParam(event, 'id')))).get()
  if (!t || !actieveKoppeling(db, g.id, t.schaatserId)) throw createError({ statusCode: 404, message: 'Deze training bestaat niet.' })
  return { trainerId: g.id, t: toewijzingen(db, t.schaatserId, eq(trainingstoewijzing.id, t.id))[0]!, schaatserId: t.schaatserId }
}
