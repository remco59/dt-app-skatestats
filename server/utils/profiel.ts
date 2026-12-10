import { and, desc, eq, sql } from 'drizzle-orm'
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import * as schema from '../database/schema'
import { naamVan, trainersVan } from './koppelingen'
import { basisPerAfstand, doelenVan, haalRealistisch } from './doelen'
import { AFSTANDEN } from '../../shared/utils/afstanden'
import { ONDERDELEN, type ProfielOnderdeel, slugVan } from '../../shared/utils/profiel'
import { vandaag } from '../../shared/utils/tijd'

const { gebruiker, profielinstelling, rit, schaatser } = schema
type Db = BetterSQLite3Database<typeof schema>

export function instellingenVan(db: Db, schaatserId: number) {
  const aan = new Set(db.select().from(profielinstelling).where(and(eq(profielinstelling.schaatserId, schaatserId), eq(profielinstelling.openbaar, true))).all().map(i => i.onderdeel))
  return Object.fromEntries(ONDERDELEN.map(o => [o, aan.has(o)])) as Record<ProfielOnderdeel, boolean>
}

export function zetInstellingen(db: Db, schaatserId: number, instellingen: Record<ProfielOnderdeel, boolean>) {
  db.transaction((tx) => {
    for (const onderdeel of ONDERDELEN) {
      tx.insert(profielinstelling).values({ schaatserId, onderdeel, openbaar: instellingen[onderdeel] })
        .onConflictDoUpdate({ target: [profielinstelling.schaatserId, profielinstelling.onderdeel], set: { openbaar: instellingen[onderdeel] } }).run()
    }
  })
}

/** Een schaatser met een bevestigd account; anderen hebben geen openbaar profiel. */
export function openbareSchaatser(db: Db, id: number) {
  const r = db.select().from(schaatser).innerJoin(gebruiker, eq(gebruiker.id, schaatser.gebruikerId))
    .where(and(eq(schaatser.gebruikerId, id), eq(gebruiker.emailGeverifieerd, true))).get()
  return r && { id, naam: naamVan(r.gebruiker), slug: slugVan(naamVan(r.gebruiker), id), geboortedatum: r.schaatser.geboortedatum, land: r.schaatser.land }
}

export function laatsteResultaat(db: Db, schaatserId: number) {
  return db.select({ afstand: rit.afstand, tijd: rit.eindtijd, datum: rit.datum }).from(rit)
    .where(and(eq(rit.schaatserId, schaatserId), eq(rit.status, 'gereden'))).orderBy(desc(rit.datum), desc(rit.id)).get() ?? null
}

/** Het profiel zoals een gast het ziet (17b, 17c). Trainingen en geplande wedstrijden staan er nooit in. */
export function openbaarProfiel(db: Db, id: number) {
  const s = openbareSchaatser(db, id)
  if (!s) return
  const aan = instellingenVan(db, id)
  const basis = basisPerAfstand(db, id)
  const nu = vandaag()
  const afstanden = AFSTANDEN.map((afstand) => {
    const doel = doelenVan(db, id, afstand)[0]
    return {
      afstand,
      beste: basis.get(afstand)!.beste,
      doel: aan.doeltijd && doel && doel.einddatum >= nu ? doel.doeltijd : null,
      realistisch: aan.realistische_tijd ? haalRealistisch(db, id, afstand, basis, nu) : null,
    }
  }).filter(a => a.beste !== null || a.doel !== null)
  return {
    id, naam: s.naam, slug: s.slug,
    land: aan.land ? s.land : null,
    geboortedatum: aan.geboortedatum ? s.geboortedatum : null,
    trainers: aan.trainer ? trainersVan(db, id).nu.map(t => t.naam) : [],
    toont: { doel: aan.doeltijd, realistisch: aan.realistische_tijd },
    afstanden,
    resultaten: db.select({ id: rit.id, afstand: rit.afstand, tijd: rit.eindtijd, datum: rit.datum, naam: rit.naam, bron: rit.bron }).from(rit)
      .where(and(eq(rit.schaatserId, id), eq(rit.status, 'gereden'))).orderBy(desc(rit.datum), desc(rit.id)).limit(100).all(),
  }
}

/** Zoeken op naam (17a). Ieder bevestigd account met de rol schaatser is vindbaar (ADR-025). */
export function zoekSchaatsers(db: Db, tekst: string) {
  const woorden = tekst.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 4)
  const naam = sql`lower(${gebruiker.voornaam} || ' ' || ${gebruiker.achternaam})`
  return db.select({ id: gebruiker.id, voornaam: gebruiker.voornaam, achternaam: gebruiker.achternaam }).from(schaatser)
    .innerJoin(gebruiker, eq(gebruiker.id, schaatser.gebruikerId))
    .where(and(eq(gebruiker.emailGeverifieerd, true), ...woorden.map(w => sql`instr(${naam}, ${w}) > 0`)))
    .orderBy(gebruiker.achternaam, gebruiker.voornaam).limit(30).all()
    .map(g => ({ id: g.id, naam: naamVan(g), slug: slugVan(naamVan(g), g.id), laatste: laatsteResultaat(db, g.id) }))
}
