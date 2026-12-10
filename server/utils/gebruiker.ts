import { eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { gebruiker, schaatser, supporter, trainer } from '../database/schema'

const TABEL = { schaatser, trainer, supporter }

export function rollenVan(gebruikerId: number): Rol[] {
  return ROLLEN.filter(rol => useDb().select({ id: TABEL[rol].gebruikerId }).from(TABEL[rol])
    .where(eq(TABEL[rol].gebruikerId, gebruikerId)).get())
}

const versie = (g: typeof gebruiker.$inferSelect) => g.wachtwoordHash.slice(-16)

export async function startSessie(event: H3Event, g: typeof gebruiker.$inferSelect, rol?: Rol) {
  const rollen = rollenVan(g.id)
  const actief = rol && rollen.includes(rol) ? rol : rollen[0]!
  await replaceUserSession(event, { user: { id: g.id, voornaam: g.voornaam, rollen, rol: actief }, secure: { versie: versie(g) } })
}

/** Geeft de ingelogde gebruiker uit de database, of een 401. Gebruik dit in elke route die een account vraagt. */
export async function vereisGebruiker(event: H3Event) {
  const sessie = await requireUserSession(event)
  const g = useDb().select().from(gebruiker).where(eq(gebruiker.id, sessie.user.id)).get()
  if (!g || sessie.secure?.versie !== versie(g)) {
    await clearUserSession(event)
    throw createError({ statusCode: 401, message: 'Je bent uitgelogd. Log opnieuw in.' })
  }
  return { ...g, rollen: rollenVan(g.id), rol: sessie.user.rol }
}

/** Als vereisGebruiker, maar de gebruiker moet ook deze rol hebben. */
export async function vereisRol(event: H3Event, rol: Rol) {
  const g = await vereisGebruiker(event)
  if (!g.rollen.includes(rol)) throw createError({ statusCode: 403, message: 'Hiervoor heb je een andere rol nodig.' })
  return g
}
