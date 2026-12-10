import { createHash, randomBytes } from 'node:crypto'
import { and, desc, eq } from 'drizzle-orm'
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import * as schema from '../database/schema'
import { vandaag } from '../../shared/utils/tijd'

const { gebruiker, koppeling, uitnodiging } = schema
type Db = BetterSQLite3Database<typeof schema>
type Uitnodiging = typeof uitnodiging.$inferSelect
export type UitnodigingStatus = 'open' | 'gebruikt' | 'geweigerd' | 'ingetrokken' | 'verlopen'

const hash = (token: string) => createHash('sha256').update(token).digest('hex')

/** Maakt een uitnodiging van 7 dagen en geeft het token voor de link (ADR-003). In de database staat alleen de hash. */
export function maakUitnodiging(db: Db, trainerId: number) {
  const token = randomBytes(24).toString('base64url')
  const verlooptOp = new Date(Date.now() + 7 * 86400000)
  db.insert(uitnodiging).values({ trainerId, token: hash(token), verlooptOp }).run()
  return { token, verlooptOp }
}

export function uitnodigingStatus(u: Uitnodiging, nu = new Date()): UitnodigingStatus {
  if (u.gebruiktOp) return 'gebruikt'
  if (u.geweigerdOp) return 'geweigerd'
  if (u.ingetrokkenOp) return 'ingetrokken'
  return u.verlooptOp <= nu ? 'verlopen' : 'open'
}

export function zoekUitnodiging(db: Db, token: string) {
  const r = db.select().from(uitnodiging).innerJoin(gebruiker, eq(gebruiker.id, uitnodiging.trainerId)).where(eq(uitnodiging.token, hash(token))).get()
  return r && { u: r.uitnodiging, trainer: naamVan(r.gebruiker), status: uitnodigingStatus(r.uitnodiging) }
}
export const naamVan = (g: { voornaam: string, achternaam: string }) => `${g.voornaam} ${g.achternaam}`

/** De actieve koppeling tussen een trainer en een schaatser, of undefined. Hier hangt alle toegang van de trainer aan (ADR-004). */
export function actieveKoppeling(db: Db, trainerId: number, schaatserId: number) {
  return db.select().from(koppeling).where(and(eq(koppeling.trainerId, trainerId), eq(koppeling.schaatserId, schaatserId), eq(koppeling.status, 'actief'))).get()
}

export type Antwoord = 'ok' | 'onbekend' | 'zelf' | 'alGekoppeld' | Exclude<UitnodigingStatus, 'open'>
/** De schaatser accepteert of weigert. De uitnodiging werkt daarna niet meer. */
export function beantwoordUitnodiging(db: Db, token: string, schaatserId: number, accepteren: boolean): Antwoord {
  return db.transaction(() => {
    const r = zoekUitnodiging(db, token)
    if (!r) return 'onbekend'
    if (r.status !== 'open') return r.status
    if (r.u.trainerId === schaatserId) return 'zelf'
    if (actieveKoppeling(db, r.u.trainerId, schaatserId)) return 'alGekoppeld'
    const nu = new Date()
    db.update(uitnodiging).set(accepteren ? { gebruiktOp: nu, schaatserId } : { geweigerdOp: nu }).where(eq(uitnodiging.id, r.u.id)).run()
    if (accepteren) db.insert(koppeling).values({ trainerId: r.u.trainerId, schaatserId, startdatum: vandaag() }).run()
    return 'ok'
  })
}

/** Trainer of schaatser beëindigt. Geeft false als die koppeling er niet (meer) is. */
export function beeindigKoppeling(db: Db, id: number, gebruikerId: number): boolean {
  const k = db.select().from(koppeling).where(and(eq(koppeling.id, id), eq(koppeling.status, 'actief'))).get()
  if (!k || (k.trainerId !== gebruikerId && k.schaatserId !== gebruikerId)) return false
  db.update(koppeling).set({ status: 'beeindigd' }).where(eq(koppeling.id, id)).run()
  return true
}

/** De schaatsers met een actieve koppeling, op naam. */
export function schaatsersVan(db: Db, trainerId: number) {
  return db.select({ id: gebruiker.id, voornaam: gebruiker.voornaam, achternaam: gebruiker.achternaam, koppelingId: koppeling.id, sinds: koppeling.startdatum })
    .from(koppeling).innerJoin(gebruiker, eq(gebruiker.id, koppeling.schaatserId))
    .where(and(eq(koppeling.trainerId, trainerId), eq(koppeling.status, 'actief'))).all()
    .map(s => ({ ...s, naam: naamVan(s) })).sort((a, b) => a.naam.localeCompare(b.naam, 'nl'))
}

/** De trainers van een schaatser, nu en eerder. */
export function trainersVan(db: Db, schaatserId: number) {
  const alle = db.select().from(koppeling).innerJoin(gebruiker, eq(gebruiker.id, koppeling.trainerId))
    .where(eq(koppeling.schaatserId, schaatserId)).orderBy(desc(koppeling.id)).all()
    .map(r => ({ id: r.koppeling.id, naam: naamVan(r.gebruiker), voornaam: r.gebruiker.voornaam, sinds: r.koppeling.startdatum, status: r.koppeling.status }))
  return { nu: alle.filter(k => k.status === 'actief'), eerder: alle.filter(k => k.status === 'beeindigd') }
}
