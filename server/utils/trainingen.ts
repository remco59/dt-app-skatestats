import { and, asc, eq } from 'drizzle-orm'
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import * as schema from '../database/schema'
import type { Onderdeel } from '../../shared/utils/training'
import { plusDagen } from '../../shared/utils/tijd'

const { gebruiker, training, trainingsonderdeel, trainingstoewijzing } = schema
type Db = BetterSQLite3Database<typeof schema>
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
export type Inhoud = { naam: string, omschrijving: string, onderdelen: Onderdeel[] }

export function onderdelenVan(db: Db, trainingId: number): Onderdeel[] {
  return db.select({ naam: trainingsonderdeel.naam, herhalingen: trainingsonderdeel.herhalingen, afstandM: trainingsonderdeel.afstandM, duurS: trainingsonderdeel.duurS, rustS: trainingsonderdeel.rustS, rustM: trainingsonderdeel.rustM })
    .from(trainingsonderdeel).where(eq(trainingsonderdeel.trainingId, trainingId)).orderBy(asc(trainingsonderdeel.volgnummer)).all()
}
function zetOnderdelen(tx: Tx, trainingId: number, onderdelen: Onderdeel[]) {
  tx.delete(trainingsonderdeel).where(eq(trainingsonderdeel.trainingId, trainingId)).run()
  onderdelen.forEach((o, i) => tx.insert(trainingsonderdeel).values({ ...o, trainingId, volgnummer: i + 1 }).run())
}
function voegToe(tx: Tx, eigenaarId: number, i: Inhoud, extra: { isTemplate?: boolean, gedeeld?: boolean } = {}) {
  const t = tx.insert(training).values({ eigenaarId, naam: i.naam, omschrijving: i.omschrijving, ...extra }).returning().get()
  zetOnderdelen(tx, t.id, i.onderdelen)
  return t.id
}

export type Plan = { schaatserId: number, datum: string, tijd: string | null }

/** Plant een training in voor een of meer schaatsers, eventueel een aantal weken achter elkaar (K19). Geeft de ids. */
export function wijsToe(tx: Db | Tx, trainingId: number, plannen: Plan[], weken: number): number[] {
  return plannen.flatMap(p => Array.from({ length: weken }, (_, week) => tx.insert(trainingstoewijzing)
    .values({ ...p, trainingId, datum: plusDagen(p.datum, week * 7) }).returning().get().id))
}

/** Maakt een training en plant hem in. Opslaan als template maakt een aparte kopie (ADR-022). */
export function maakTraining(db: Db, eigenaarId: number, inhoud: Inhoud, plannen: Plan[], weken: number, template?: { gedeeld: boolean }) {
  return db.transaction((tx) => {
    const trainingId = voegToe(tx, eigenaarId, inhoud)
    if (template) voegToe(tx, eigenaarId, inhoud, { isTemplate: true, gedeeld: template.gedeeld })
    return { trainingId, toewijzingen: wijsToe(tx, trainingId, plannen, weken) }
  })
}

export function wijzigInhoud(db: Db, trainingId: number, i: Inhoud) {
  db.transaction((tx) => {
    tx.update(training).set({ naam: i.naam, omschrijving: i.omschrijving }).where(eq(training.id, trainingId)).run()
    zetOnderdelen(tx, trainingId, i.onderdelen)
  })
}

/** Haalt één geplande training weg. Was het de laatste, dan verdwijnt ook de inhoud. */
export function verwijderToewijzing(db: Db, id: number) {
  db.transaction((tx) => {
    const t = tx.delete(trainingstoewijzing).where(eq(trainingstoewijzing.id, id)).returning().get()
    if (!t) return
    const nog = tx.select().from(trainingstoewijzing).where(eq(trainingstoewijzing.trainingId, t.trainingId)).get()
    if (!nog) tx.delete(training).where(eq(training.id, t.trainingId)).run()
  })
}

/** Geplande trainingen van een schaatser, met de inhoud en de maker. */
export function toewijzingen(db: Db, schaatserId: number, ...voorwaarden: Parameters<typeof and>) {
  return db.select({ id: trainingstoewijzing.id, datum: trainingstoewijzing.datum, tijd: trainingstoewijzing.tijd, status: trainingstoewijzing.status, trainingId: training.id, naam: training.naam, omschrijving: training.omschrijving, eigenaarId: training.eigenaarId, voornaam: gebruiker.voornaam, achternaam: gebruiker.achternaam })
    .from(trainingstoewijzing).innerJoin(training, eq(training.id, trainingstoewijzing.trainingId)).leftJoin(gebruiker, eq(gebruiker.id, training.eigenaarId))
    .where(and(eq(trainingstoewijzing.schaatserId, schaatserId), ...voorwaarden))
    .orderBy(asc(trainingstoewijzing.datum), asc(trainingstoewijzing.tijd), asc(trainingstoewijzing.id)).all()
    .map(({ voornaam, achternaam, eigenaarId, ...t }) => ({ ...t, eigenaarId, eigen: eigenaarId === schaatserId, maker: [voornaam, achternaam].filter(Boolean).join(' ') }))
}
