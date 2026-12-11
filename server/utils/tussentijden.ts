// Tussentijden uit de uitslag-Excel van het KNSB-systeem (Emando Vantage). Alleen voor ritten zonder tussentijden:
// eigen ingevulde tijden worden nooit overschreven. De endpoints zijn niet gedocumenteerd; zie README.
import { and, eq, isNotNull } from 'drizzle-orm'
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import { strFromU8, unzipSync } from 'fflate'
import * as schema from '../database/schema'
import { meetpunten } from '../../shared/utils/verval'

const { rit, schaatser, gebruiker, tussentijd } = schema

const LIJST = 'https://inschrijven.schaatsen.nl/api/competitions'
const EXCEL = (id: string) => `https://emandovantage.com/api/competitions/${id}/reports/Results/5`

/** Eén rit van één schaatser: de passages in meters en de doorlopende tijden in honderdsten, met de finish als laatste. */
export type Passages = { naam: string, meters: number[], tijden: number[] }
export type Wedstrijd = { id: string, start: string, einde: string, passages?: Passages[] }

/** "1:00.99" of "13.24" naar honderdsten. */
export function leesExcelTijd(tekst: unknown): number | undefined {
  const m = /^(?:(\d+):)?(\d{1,2})[.,](\d{2})$/.exec(String(tekst ?? '').trim())
  if (!m) return
  const t = Number(m[1] ?? 0) * 6000 + Number(m[2]) * 100 + Number(m[3])
  return t || undefined
}

// ---- xlsx lezen (alleen wat nodig is: tekst en getallen per cel) ----

const tag = (naam: string) => `<(?:\\w+:)?${naam}\\b`
const ontsnap = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, '\'').replace(/&amp;/g, '&')
const kolomNummer = (ref: string) => [...ref.replace(/\d+/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1

function gedeeldeTeksten(xml: string): string[] {
  return [...xml.matchAll(new RegExp(`${tag('si')}[^>]*>([\\s\\S]*?)</(?:\\w+:)?si>`, 'g'))]
    .map(m => ontsnap([...m[1]!.matchAll(new RegExp(`${tag('t')}[^>]*>([\\s\\S]*?)</(?:\\w+:)?t>`, 'g'))].map(t => t[1]).join('')))
}

type Rij = Map<number, string>

function leesBlad(xml: string, teksten: string[]): Rij[] {
  const rijen: Rij[] = []
  for (const r of xml.matchAll(new RegExp(`${tag('row')}[^>]*>([\\s\\S]*?)</(?:\\w+:)?row>`, 'g'))) {
    const rij: Rij = new Map()
    for (const c of r[1]!.matchAll(new RegExp(`${tag('c')}([^>]*?)(?:/>|>([\\s\\S]*?)</(?:\\w+:)?c>)`, 'g'))) {
      const ref = /\br="([A-Z]+\d+)"/.exec(c[1]!)?.[1]
      const soort = /\bt="(\w+)"/.exec(c[1]!)?.[1]
      const waarde = new RegExp(`${tag('v')}[^>]*>([\\s\\S]*?)</(?:\\w+:)?v>`).exec(c[2] ?? '')?.[1]
      const inline = new RegExp(`${tag('t')}[^>]*>([\\s\\S]*?)</(?:\\w+:)?t>`).exec(c[2] ?? '')?.[1]
      const tekst = soort === 's' && waarde !== undefined ? teksten[Number(waarde)] : soort === 'inlineStr' ? ontsnap(inline ?? '') : waarde === undefined ? undefined : ontsnap(waarde)
      if (ref && tekst !== undefined && tekst !== '') rij.set(kolomNummer(ref), tekst.trim())
    }
    rijen.push(rij)
  }
  return rijen
}

/** Namen en bestanden van de bladen, in volgorde van het werkboek. */
function bladen(bestanden: Record<string, Uint8Array>): { naam: string, pad: string }[] {
  const tekst = (pad: string) => bestanden[pad] ? strFromU8(bestanden[pad]).replace(/^﻿/, '') : ''
  const doelen = new Map([...tekst('xl/_rels/workbook.xml.rels').matchAll(/<(?:\w+:)?Relationship\b([^>]*)>/g)].map((m) => {
    return [/\bId="([^"]+)"/.exec(m[1]!)?.[1], /\bTarget="([^"]+)"/.exec(m[1]!)?.[1]] as const
  }))
  return [...tekst('xl/workbook.xml').matchAll(new RegExp(`${tag('sheet')}([^>]*)>`, 'g'))].flatMap((m) => {
    const naam = /\bname="([^"]*)"/.exec(m[1]!)?.[1]
    const doel = doelen.get(/\br:id="([^"]+)"/.exec(m[1]!)?.[1])
    if (naam === undefined || !doel) return []
    return [{ naam: ontsnap(naam), pad: doel.startsWith('/') ? doel.slice(1) : `xl/${doel}` }]
  })
}

// ---- rituitslagen ----

const PASSAGE = /^(\d+)\s*m$/i
const [LINKS, RECHTS] = [4, 10] // de kolommen met naam en passages van de binnen- en buitenbaan (E en K)

/**
 * Leest de bladen met rituitslagen. Per paar staat er een regel met twee namen,
 * daaronder per passage de label ("300m"), de doorlopende tijd en de rondetijd.
 */
export function leesKnsbExcel(bestand: Uint8Array): Passages[] {
  const bestanden = unzipSync(bestand)
  const teksten = bestanden['xl/sharedStrings.xml'] ? gedeeldeTeksten(strFromU8(bestanden['xl/sharedStrings.xml'])) : []
  const alles: Passages[] = []
  for (const { pad } of bladen(bestanden)) {
    if (!bestanden[pad]) continue
    const rijen = leesBlad(strFromU8(bestanden[pad]), teksten)
    if (!rijen.slice(0, 10).some(r => /^\d+\.\s*Rituitslag/i.test(r.get(0) ?? ''))) continue

    let huidig: Passages[] = []
    const sluit = () => {
      alles.push(...huidig.filter(p => p.tijden.length))
      huidig = []
    }
    rijen.forEach((rij, i) => {
      const volgende = rijen[i + 1]
      const isNaamregel = (kol: number) => !!rij.get(kol) && !PASSAGE.test(rij.get(kol)!) && PASSAGE.test(volgende?.get(kol) ?? '')
      if (isNaamregel(LINKS) || isNaamregel(RECHTS)) {
        sluit()
        huidig = [LINKS, RECHTS].flatMap(kol => isNaamregel(kol) ? [{ naam: rij.get(kol)!, meters: [], tijden: [] }] : [])
        return
      }
      const kolommen = [LINKS, RECHTS].filter(kol => PASSAGE.test(rij.get(kol) ?? ''))
      // Staat er maar één schaatser in het paar, dan staat die altijd links.
      for (const kol of kolommen) {
        const p = huidig[kol === LINKS || huidig.length === 1 ? 0 : 1]
        const tijd = leesExcelTijd(rij.get(kol + 1))
        if (p && tijd) { p.meters.push(Number(PASSAGE.exec(rij.get(kol)!)![1])); p.tijden.push(tijd) }
      }
    })
    sluit()
  }
  return alles
}

// ---- koppelen aan ritten ----

const VOEGSELS = new Set(['van', 'de', 'der', 'den', 'het', 'ten', 'ter', 'te', 'in', 'op', 't', 'el', 'von'])
/** "Ramona van Leeuwen- van Noort" en "Ramona Leeuwen-Noort" geven dezelfde woorden. */
export function naamWoorden(naam: string): Set<string> {
  return new Set(naam.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w && !VOEGSELS.has(w)))
}
export function zelfdeNaam(a: string, b: string) {
  const [x, y] = [naamWoorden(a), naamWoorden(b)]
  if (!x.size || !y.size) return false
  const [klein, groot] = x.size <= y.size ? [x, y] : [y, x]
  return [...klein].every(w => groot.has(w))
}

/** De tussentijden (zonder finish) bij een rit, of niets als er geen één duidelijke treffer is. */
export function zoekTussentijden(passages: Passages[], zoek: { naam: string, afstand: number, eindtijd: number }): number[] | undefined {
  const punten = meetpunten(zoek.afstand)
  const gevonden = passages.filter(p =>
    p.tijden.at(-1) === zoek.eindtijd
    && p.meters.length === punten.length
    && p.meters.every((m, i) => m === punten[i])
    && zelfdeNaam(p.naam, zoek.naam))
  const sleutels = new Set(gevonden.map(p => p.tijden.join(',')))
  if (sleutels.size !== 1) return
  const tijden = gevonden[0]!.tijden.slice(0, -1)
  const oplopend = tijden.every((t, i) => t > (tijden[i - 1] ?? 0) && t < zoek.eindtijd)
  return tijden.length && oplopend ? tijden : undefined
}

/**
 * Vult ontbrekende tussentijden van één schaatser aan uit de opgehaalde wedstrijden.
 * Een rit komt alleen in aanmerking als hij gereden is, via SSR kwam en nog geen tussentijden heeft.
 */
export function verwerkTussentijden(db: BetterSQLite3Database<typeof schema>, schaatserId: number, naam: string, wedstrijden: Wedstrijd[]) {
  return db.transaction((tx) => {
    const heeft = new Set(tx.select({ id: tussentijd.ritId }).from(tussentijd).innerJoin(rit, eq(rit.id, tussentijd.ritId)).where(eq(rit.schaatserId, schaatserId)).all().map(t => t.id))
    let aantal = 0
    for (const r of tx.select().from(rit).where(and(eq(rit.schaatserId, schaatserId), eq(rit.status, 'gereden'), eq(rit.bron, 'ssr'))).all()) {
      if (heeft.has(r.id) || r.eindtijd === null || meetpunten(r.afstand).length < 2) continue
      for (const w of wedstrijden.filter(w => w.passages && r.datum >= w.start && r.datum <= w.einde)) {
        const tijden = zoekTussentijden(w.passages!, { naam, afstand: r.afstand, eindtijd: r.eindtijd })
        if (!tijden) continue
        tijden.forEach((tijd, i) => tx.insert(tussentijd).values({ ritId: r.id, volgnummer: i + 1, tijd }).run())
        aantal++
        break
      }
    }
    return aantal
  })
}

// ---- ophalen ----

type RuweWedstrijd = { id: string, discipline: string, starts: string, ends?: string | null, resultsStatus: number }
const dag = (iso: string) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' })

let lijst: { op: number, wedstrijden: Wedstrijd[] } | undefined
const bladCache = new Map<string, { op: number, passages: Passages[] | null }>()
const UUR = 60 * 60 * 1000

/** Wedstrijden op de lange baan met een definitieve uitslag. De lijst gaat niet verder terug dan juni 2026. */
async function haalLijst(): Promise<Wedstrijd[]> {
  if (lijst && Date.now() - lijst.op < UUR) return lijst.wedstrijden
  const ruw = await $fetch<RuweWedstrijd[]>(LIJST, { responseType: 'json', timeout: 30_000, retry: 1 })
  const wedstrijden = ruw.filter(w => w.discipline === 'SpeedSkating.LongTrack' && w.resultsStatus === 2)
    .map(w => ({ id: w.id, start: dag(w.starts), einde: dag(w.ends ?? w.starts) }))
  lijst = { op: Date.now(), wedstrijden }
  return wedstrijden
}

async function haalPassages(id: string): Promise<Passages[] | null> {
  const bekend = bladCache.get(id)
  if (bekend && Date.now() - bekend.op < UUR) return bekend.passages
  let passages: Passages[] | null = null
  try {
    const data = await $fetch<ArrayBuffer>(EXCEL(id), { responseType: 'arrayBuffer', timeout: 30_000, retry: 1 })
    passages = leesKnsbExcel(new Uint8Array(data))
  }
  catch (e) { console.error(`KNSB-uitslag ${id} ophalen mislukt:`, (e as Error).message) }
  bladCache.set(id, { op: Date.now(), passages })
  return passages
}

/** Zoekt voor één schaatser de ontbrekende tussentijden. Geeft het aantal ritten dat is aangevuld. */
export async function vulTussentijden(db: BetterSQLite3Database<typeof schema>, schaatserId: number) {
  const s = db.select({ voornaam: gebruiker.voornaam, achternaam: gebruiker.achternaam }).from(schaatser)
    .innerJoin(gebruiker, eq(gebruiker.id, schaatser.gebruikerId))
    .where(and(eq(schaatser.gebruikerId, schaatserId), isNotNull(schaatser.ssrSkaterId))).get()
  if (!s) return 0
  const open = db.select({ datum: rit.datum, id: rit.id }).from(rit)
    .where(and(eq(rit.schaatserId, schaatserId), eq(rit.status, 'gereden'), eq(rit.bron, 'ssr'))).all()
    .filter(r => !db.select().from(tussentijd).where(eq(tussentijd.ritId, r.id)).get())
  if (!open.length) return 0

  const wedstrijden = (await haalLijst()).filter(w => open.some(r => r.datum >= w.start && r.datum <= w.einde))
  for (const w of wedstrijden) w.passages = await haalPassages(w.id) ?? undefined
  return verwerkTussentijden(db, schaatserId, `${s.voornaam} ${s.achternaam}`, wedstrijden)
}
