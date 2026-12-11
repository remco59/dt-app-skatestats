import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from '../server/database/schema'
import { verwerkResultaten } from '../server/utils/resultaten'
import { leesSsrLink, leesSsrTijd, zoekAchternamen } from '../server/utils/ssr'
import { beantwoordVraag, wijzigKoppeling } from '../server/utils/ritten'
import { basisPerAfstand, berekenRealistisch, haalRealistisch, metHerberekening } from '../server/utils/doelen'
import { berekenBasis, eindeSeizoen, realistischeTijd, seizoen } from '../shared/utils/realistisch'
import { maakTraining, onderdelenVan, toewijzingen, verwijderToewijzing, wijzigInhoud } from '../server/utils/trainingen'
import { actieveKoppeling, beantwoordUitnodiging, beeindigKoppeling, maakUitnodiging, schaatsersVan, trainersVan, zoekUitnodiging } from '../server/utils/koppelingen'
import { leesDuur, toonOnderdeel } from '../shared/utils/training'
import { maandagVan, plusDagen, leesTijd, toonDatum, toonTijd, toonVerschil } from '../shared/utils/tijd'
import { berekenRecords } from '../shared/utils/records'
import { berekenRondes, meetpunten } from '../shared/utils/verval'

function maakDb() {
  const sqlite = new Database(':memory:')
  sqlite.pragma('foreign_keys = ON')
  const map = 'server/database/migraties/'
  for (const f of readdirSync(map).filter(f => f.endsWith('.sql')).sort()) sqlite.exec(readFileSync(map + f, 'utf8'))
  const db = drizzle(sqlite, { schema })
  db.insert(schema.gebruiker).values({ id: 1, voornaam: 'A', achternaam: 'B', email: 'a@b.nl', wachtwoordHash: 'x' }).run()
  db.insert(schema.schaatser).values({ gebruikerId: 1, geboortedatum: '2000-01-01' }).run()
  return db
}
const res = (o = {}) => ({ afstand: 1000, tijd: 7840, datum: '2026-10-12', locatie: 'Kardinge', naam: 'Cup', wedstrijdId: 5, ritId: 1, ...o })
const eigen = (o = {}) => ({ schaatserId: 1, aangemaaktDoor: 1, naam: 'Gepland', datum: '2026-10-12', afstand: 1000, bron: 'handmatig' as const, status: 'gepland' as const, ...o })
const ritten = (db: ReturnType<typeof maakDb>) => db.select().from(schema.rit).all()

test('tijden lezen en tonen', () => {
  assert.equal(leesSsrTijd('1.18,40'), 7840)
  assert.equal(leesSsrTijd('36,17'), 3617)
  assert.equal(leesSsrTijd('12.41,69'), 76169)
  assert.equal(leesSsrTijd('DQ'), undefined)
  assert.equal(toonTijd(7840), '1:18.40')
  assert.equal(toonTijd(6005), '1:00.05')
  assert.equal(toonTijd(3920), '39.20')
  assert.equal(toonDatum('2009-12-11', true), 'vr 11 dec 2009')
})
test('link en namen', () => {
  assert.deepEqual(leesSsrLink('http://speedskatingresults.com/index.php?p=3&e=3546&r=6&s=831'), { wedstrijdId: 3546, ritId: 6 })
  assert.equal(leesSsrLink('onzin'), undefined)
  assert.deepEqual(zoekAchternamen('van der Wüst'), ['van der Wust', 'Wust'])
  assert.deepEqual(zoekAchternamen('Denneman'), ['Denneman'])
})
test('twee keer ophalen geeft geen dubbele ritten; een gecorrigeerde tijd wordt overgenomen', () => {
  const db = maakDb()
  assert.equal(verwerkResultaten(db, 1, [res()]), 1)
  assert.equal(verwerkResultaten(db, 1, [res({ tijd: 7839 })]), 0)
  assert.deepEqual(ritten(db).map(r => r.eindtijd), [7839])
})
test('één geplande rit wordt gekoppeld', () => {
  const db = maakDb()
  db.insert(schema.rit).values(eigen()).run()
  verwerkResultaten(db, 1, [res()])
  const [r, ...meer] = ritten(db)
  assert.equal(meer.length, 0)
  assert.equal(r!.status, 'gereden')
  assert.equal(r!.bron, 'ssr')
})
test('andere afstand wordt niet gekoppeld', () => {
  const db = maakDb()
  db.insert(schema.rit).values(eigen({ afstand: 500 })).run()
  verwerkResultaten(db, 1, [res()])
  assert.deepEqual(ritten(db).map(r => [r.status, r.mogelijkZelfdeAlsId]), [['gepland', null], ['gereden', null]])
})
test('onduidelijk: twee resultaten, twee geplande ritten of een eigen resultaat', () => {
  const db = maakDb()
  db.insert(schema.rit).values(eigen()).run()
  verwerkResultaten(db, 1, [res(), res({ ritId: 2 })])
  assert.deepEqual(ritten(db).map(r => [r.status, r.mogelijkZelfdeAlsId]), [['gepland', null], ['gereden', 1], ['gereden', 1]])

  const db2 = maakDb()
  db2.insert(schema.rit).values([eigen(), eigen()]).run()
  verwerkResultaten(db2, 1, [res()])
  assert.equal(ritten(db2)[2]!.mogelijkZelfdeAlsId, 1)

  const db3 = maakDb()
  db3.insert(schema.rit).values(eigen({ status: 'gereden', eindtijd: 7841 })).run()
  verwerkResultaten(db3, 1, [res()])
  assert.deepEqual(ritten(db3).map(r => [r.eindtijd, r.mogelijkZelfdeAlsId]), [[7841, null], [7840, 1]])
})

test('ingetypte tijden', () => {
  for (const [i, u] of [['1:18.40', 7840], ['1.18,40', 7840], ['39,2', 3920], ['62.10', 6210], ['1:75.00', undefined], ['1:18', undefined], ['', undefined]] as const)
    assert.equal(leesTijd(i), u, i)
  assert.equal(toonVerschil(120), '+1.20')
  assert.equal(toonVerschil(-60), '-0.60')
})
test('verval: het voorbeeld uit wireframe 7b', () => {
  assert.deepEqual(meetpunten(1500), [300, 700, 1100, 1500])
  assert.deepEqual(meetpunten(10000).length, 25)
  const { rondes, gemiddeldVerval } = berekenRondes(1000, 7840, [1810, 4765])
  assert.deepEqual(rondes.map(r => r.ronde), [1810, 2955, 3075])
  assert.deepEqual(rondes.map(r => r.verval), [null, null, 120])
  assert.deepEqual(rondes.map(r => r.vsGemiddeld), [null, -60, 60])
  assert.equal(gemiddeldVerval, 120)
  assert.equal(berekenRondes(500, 3920, [1050]).gemiddeldVerval, null) // maar één volle ronde
  assert.deepEqual(berekenRondes(1000, 7840, []).rondes, [])
})
test('vraag met ja: het resultaat komt bij de eigen rit, met tussentijden', () => {
  const db = maakDb()
  db.insert(schema.rit).values([eigen(), eigen()]).run()
  verwerkResultaten(db, 1, [res(), res({ ritId: 2 })])
  db.insert(schema.tussentijd).values({ ritId: 3, volgnummer: 1, tijd: 1810 }).run()
  assert.equal(beantwoordVraag(db, ritten(db)[2]!, true), 1)
  assert.deepEqual(ritten(db).map(r => [r.id, r.status, r.mogelijkZelfdeAlsId]), [[1, 'gereden', null], [2, 'gepland', null], [4, 'gereden', null]])
  assert.equal(db.select().from(schema.tussentijd).get()!.ritId, 1)
  assert.equal(verwerkResultaten(db, 1, [res(), res({ ritId: 2 })]), 0) // niet opnieuw
})
test('koppeling wijzigen en losmaken', () => {
  const db = maakDb()
  db.insert(schema.rit).values(eigen()).run()
  verwerkResultaten(db, 1, [res()]) // automatisch gekoppeld
  const los = wijzigKoppeling(db, ritten(db)[0]!, null)!
  assert.deepEqual(ritten(db).map(r => [r.naam, r.status, r.bron, r.eindtijd]), [['Gepland', 'gepland', 'handmatig', null], ['Cup', 'gereden', 'ssr', 7840]])
  assert.equal(verwerkResultaten(db, 1, [res()]), 0) // wordt niet opnieuw automatisch gekoppeld
  const terug = ritten(db).find(r => r.id === los)!
  assert.equal(wijzigKoppeling(db, terug, 999), undefined)
  assert.equal(wijzigKoppeling(db, terug, 1), 1)
  assert.deepEqual(ritten(db).map(r => [r.naam, r.status]), [['Gepland', 'gereden']])
})

test('regel B: seizoenen, verbetering en realistische tijd', () => {
  assert.equal(seizoen('2026-06-30'), 2025)
  assert.equal(seizoen('2026-07-01'), 2026)
  assert.equal(eindeSeizoen('2026-12-10'), '2027-06-30')
  // 1:20.80 twee seizoenen geleden, nu 1:18.40: 1,20 s sneller per seizoen. Het seizoen ertussen telt niet mee.
  const b = berekenBasis([{ datum: '2024-11-01', tijd: 8080 }, { datum: '2024-12-01', tijd: 8200 }, { datum: '2025-11-01', tijd: 7990 }, { datum: '2026-11-01', tijd: 7840 }])
  assert.deepEqual(b, { beste: 7840, verbetering: 120 })
  assert.equal(realistischeTijd(1000, b, '2026-12-10', null), 7720) // zonder doel: 1 seizoen
  assert.equal(realistischeTijd(1000, b, '2026-12-10', '2027-02-28'), 7814) // met doel: 80 dagen
  assert.equal(realistischeTijd(1000, b, '2026-12-10', '2026-12-10'), 7840)
  // langzamer geworden: de realistische tijd is langzamer dan de beste tijd
  assert.equal(realistischeTijd(1000, berekenBasis([{ datum: '2025-11-01', tijd: 7800 }, { datum: '2026-11-01', tijd: 7900 }]), '2026-12-10', null), 7900)
  assert.deepEqual(berekenBasis([{ datum: '2026-11-01', tijd: 7840 }]), { beste: 7840, verbetering: null })
  assert.equal(realistischeTijd(1000, { beste: 7840, verbetering: 4000 }, '2026-12-10', null), null)
})
test('realistisch doel: opslaan, opnieuw berekenen en verlopen doel', () => {
  const db = maakDb()
  const opgeslagen = () => db.select().from(schema.realistischDoel).all().map(r => [r.doelId, r.realistischeTijd, r.berekendTot])
  const gereden = (datum: string, eindtijd: number) => db.insert(schema.rit).values(eigen({ status: 'gereden' as const, datum, eindtijd })).run()
  const haal = (nu: string) => haalRealistisch(db, 1, 1000, basisPerAfstand(db, 1), nu)
  gereden('2025-11-01', 7960)
  assert.equal(haal('2026-12-10'), null)
  gereden('2026-11-01', 7840)
  assert.equal(haal('2026-12-10'), 7720)
  assert.equal(haal('2026-12-11'), 7720) // de opgeslagen berekening
  assert.deepEqual(opgeslagen(), [[null, 7720, '2027-06-30']])
  db.insert(schema.doel).values({ schaatserId: 1, afstand: 1000, doeltijd: 7700, einddatum: '2027-02-28' }).run()
  assert.equal(berekenRealistisch(db, 1, 1000, undefined, '2026-12-10'), 7814)
  assert.equal(haal('2026-12-10'), 7814)
  assert.equal(haal('2027-03-01'), 7720) // doel voorbij: weer tot het einde van het seizoen
  assert.equal(haal('2027-07-02'), 7720)
  assert.deepEqual(opgeslagen().at(-1), [null, 7720, '2028-06-30']) // nieuw seizoen: nieuwe berekening
  const aantal = opgeslagen().length
  metHerberekening(db, 1, () => {}) // niets veranderd
  assert.equal(opgeslagen().length, aantal)
  metHerberekening(db, 1, () => db.delete(schema.rit).run())
  assert.equal(haal('2027-07-02'), null)
})

test('weken en onderdelen', () => {
  assert.equal(maandagVan('2026-12-13'), '2026-12-07') // zondag
  assert.equal(maandagVan('2026-12-07'), '2026-12-07')
  assert.equal(plusDagen('2026-10-24', 7), '2026-10-31') // over de wintertijd heen
  const o = (x = {}) => toonOnderdeel({ naam: 'x', herhalingen: null, afstandM: null, duurS: null, rustS: null, rustM: null, ...x })
  assert.equal(o({ herhalingen: 8, afstandM: 400, rustS: 120 }), '8 x 400 m, 2 min rust')
  assert.equal(o({ herhalingen: 8, afstandM: 400, rustM: 200 }), '8 x 400 m, 200 m rust')
  assert.equal(o({ duurS: 90 }), '1:30 min')
  assert.equal(o({ herhalingen: 20 }), '20 x')
  assert.equal(o(), '')
  assert.equal(leesDuur('2:00'), 120)
  assert.equal(leesDuur('2'), undefined)
})
test('training herhalen, als template bewaren, wijzigen en verwijderen', () => {
  const db = maakDb()
  const ingebakken = db.select().from(schema.training).all()
  assert.deepEqual(ingebakken.map(t => [t.naam, onderdelenVan(db, t.id).length]), [['Duurtraining', 3], ['Intervallen 400 m', 3], ['Sprint', 4]])
  const inhoud = { naam: 'Tempo', omschrijving: '', onderdelen: [{ naam: 'A', herhalingen: 8, afstandM: 400, duurS: null, rustS: 120, rustM: null }] }
  maakTraining(db, 1, inhoud, [{ schaatserId: 1, datum: '2026-12-10', tijd: null }], 3, { gedeeld: false })
  assert.deepEqual(toewijzingen(db, 1).map(t => [t.datum, t.eigen]), [['2026-12-10', true], ['2026-12-17', true], ['2026-12-24', true]])
  const template = db.select().from(schema.training).all().at(-1)!
  assert.deepEqual([template.isTemplate, template.gedeeld, onderdelenVan(db, template.id).length], [true, false, 1])
  const [t] = toewijzingen(db, 1)
  wijzigInhoud(db, t!.trainingId, { ...inhoud, naam: 'Anders', onderdelen: [] })
  assert.equal(onderdelenVan(db, template.id).length, 1) // het template is een kopie
  for (const x of toewijzingen(db, 1)) verwijderToewijzing(db, x.id)
  assert.equal(db.select().from(schema.training).all().length, 4) // alleen nog de templates
})

test('uitnodiging: eenmalig, weigeren, verlopen, en opnieuw koppelen', () => {
  const db = maakDb()
  db.insert(schema.gebruiker).values({ id: 2, voornaam: 'T', achternaam: 'R', email: 't@b.nl', wachtwoordHash: 'x' }).run()
  db.insert(schema.trainer).values([{ gebruikerId: 1 }, { gebruikerId: 2 }]).run()
  const nieuw = (trainerId = 2) => maakUitnodiging(db, trainerId).token
  assert.equal(beantwoordUitnodiging(db, 'onzin', 1, true), 'onbekend')
  assert.equal(beantwoordUitnodiging(db, nieuw(1), 1, true), 'zelf')
  const nee = nieuw()
  assert.equal(beantwoordUitnodiging(db, nee, 1, false), 'ok')
  assert.equal(beantwoordUitnodiging(db, nee, 1, true), 'geweigerd')
  assert.equal(actieveKoppeling(db, 2, 1), undefined)
  const ja = nieuw()
  assert.equal(beantwoordUitnodiging(db, ja, 1, true), 'ok')
  assert.equal(beantwoordUitnodiging(db, ja, 1, true), 'gebruikt')
  assert.equal(beantwoordUitnodiging(db, nieuw(), 1, true), 'alGekoppeld')
  const oud = nieuw()
  db.update(schema.uitnodiging).set({ verlooptOp: new Date(Date.now() - 1000) }).run()
  assert.equal(zoekUitnodiging(db, oud)!.status, 'verlopen')
  const [s] = schaatsersVan(db, 2)
  assert.equal(beeindigKoppeling(db, s!.koppelingId, 3), false) // iemand anders
  assert.equal(beeindigKoppeling(db, s!.koppelingId, 1), true)
  assert.equal(schaatsersVan(db, 2).length, 0)
  assert.equal(beantwoordUitnodiging(db, nieuw(), 1, true), 'ok') // nieuwe koppeling, de oude blijft staan
  assert.deepEqual([trainersVan(db, 1).nu.length, trainersVan(db, 1).eerder.length], [1, 1])
})

test('openbaar profiel: standaard alleen resultaten, de rest na aanzetten', async () => {
  const { openbaarProfiel, zetInstellingen, zoekSchaatsers } = await import('../server/utils/profiel')
  const { slugVan, idUitSlug } = await import('../shared/utils/profiel')
  assert.equal(slugVan('Anna de Vriés', 12), 'anna-de-vries-12')
  assert.equal(idUitSlug('anna-de-vries-12'), 12)
  assert.equal(idUitSlug('anna'), undefined)
  const db = maakDb()
  db.insert(schema.rit).values(eigen({ status: 'gereden', eindtijd: 7840 })).run()
  db.insert(schema.rit).values(eigen({ status: 'gepland', datum: '2099-01-01' })).run()
  db.insert(schema.doel).values({ schaatserId: 1, afstand: 1000, doeltijd: 7700, einddatum: '2099-01-01' }).run()
  assert.equal(openbaarProfiel(db as never, 1), undefined, 'onbevestigd account is niet openbaar')
  db.update(schema.gebruiker).set({ emailGeverifieerd: true }).run()
  let p = openbaarProfiel(db as never, 1)!
  assert.equal(p.resultaten.length, 1, 'alleen gereden ritten')
  assert.deepEqual([p.afstanden[0]!.doel, p.geboortedatum, p.trainers.length], [null, null, 0])
  zetInstellingen(db as never, 1, { doeltijd: true, realistische_tijd: false, geboortedatum: true, land: false, trainer: false })
  p = openbaarProfiel(db as never, 1)!
  assert.deepEqual([p.afstanden[0]!.doel, p.geboortedatum], [7700, '2000-01-01'])
  assert.equal(zoekSchaatsers(db as never, 'a b').length, 1)
  assert.equal(zoekSchaatsers(db as never, 'x').length, 0)
})

test('PR en SB: vergeleken met de tijden van toen', () => {
  const r = (id: number, datum: string, eindtijd: number, afstand = 500) => ({ id, datum, eindtijd, afstand })
  const x = berekenRecords([r(5, '2026-10-01', 5700), r(1, '2025-10-01', 5800), r(2, '2025-11-01', 5600), r(3, '2025-12-01', 5650), r(4, '2025-12-01', 5500), r(6, '2026-10-08', 5650), r(7, '2026-10-08', 9000, 1000)])
  const kort = (id: number) => [x.get(id)!.pr, x.get(id)!.sb, x.get(id)!.vorigePr?.tijd ?? null, x.get(id)!.vorigeSb?.tijd ?? null]
  assert.deepEqual(kort(1), [true, true, null, null]) // eerste tijd
  assert.deepEqual(kort(2), [true, true, 5800, 5800]) // blijft een PR, ook al is hij later verbeterd
  assert.deepEqual(kort(4), [true, true, 5600, 5600]) // snelste van de dag
  assert.deepEqual(kort(3), [false, false, 5500, 5500]) // zelfde dag, langzamer
  assert.deepEqual(kort(5), [false, true, 5500, null]) // eerste van het nieuwe seizoen
  assert.deepEqual(kort(6), [false, true, 5500, 5700])
  assert.deepEqual(kort(7), [true, true, null, null]) // andere afstand
  assert.equal(berekenRecords([r(1, '2025-10-01', 5800), r(2, '2025-11-01', 5800)]).get(2)!.pr, false) // evenaren telt niet
})
