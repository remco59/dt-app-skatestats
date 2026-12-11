import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { strToU8, zipSync } from 'fflate'
import * as schema from '../server/database/schema'
import { leesExcelTijd, leesKnsbExcel, verwerkTussentijden, zelfdeNaam, zoekTussentijden, type Passages } from '../server/utils/tussentijden'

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

// Een kleine uitslag-Excel in dezelfde vorm als die van het KNSB-systeem: gedeelde teksten, namespace-prefix, twee schaatsers per paar.
function maakExcel(rijen: (string | number | null)[][]) {
  const teksten: string[] = []
  const kol = (i: number) => String.fromCharCode(65 + i)
  const rijXml = rijen.map((r, n) => `<x:row r="${n + 1}">${r.map((c, i) => {
    if (c === null) return ''
    if (typeof c === 'number') return `<x:c r="${kol(i)}${n + 1}"><x:v>${c}</x:v></x:c>`
    teksten.push(c)
    return `<x:c r="${kol(i)}${n + 1}" t="s"><x:v>${teksten.length - 1}</x:v></x:c>`
  }).join('')}</x:row>`).join('')
  const ns = 'xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
  return zipSync({
    'xl/workbook.xml': strToU8(`<x:workbook ${ns}><x:sheets><x:sheet name="1 - 1500 meter rituitslag" sheetId="1" r:id="R1" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" /></x:sheets></x:workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8('<Relationships><Relationship Id="R1" Target="worksheets/sheet1.xml" /></Relationships>'),
    'xl/worksheets/sheet1.xml': strToU8(`<x:worksheet ${ns}><x:sheetData>${rijXml}</x:sheetData></x:worksheet>`),
    'xl/sharedStrings.xml': strToU8(`<x:sst ${ns}>${teksten.map(t => `<x:si><x:t>${t.replace(/&/g, '&amp;')}</x:t></x:si>`).join('')}</x:sst>`),
  })
}
const leeg = [null, null, null, null]
const blad = [
  ['1. Rituitslag 1500 meter'],
  [],
  [null, '', null, null, 'Naam', null, null, 'Cat', null, null, null, null, null, null, 'Tijd'],
  [null, 1, 'wt', 23, 'Renske Krom', null, null, 'DB1', null, null, null, null, '2:43.75', null, '2:45.06'],
  [null, null, 'rd', 38, 'Mark Peters', null, null, 'H65', null, null, null, null, '2:27.09', null, '2:48.26'],
  [],
  [...leeg, 'Renske Krom', null, null, null, null, null, 'Mark Peters'],
  [...leeg, '300m', '34.70', 34.7, null, null, null, '300m', '36.78', null, 36.78],
  [...leeg, '700m', '1:16.40', 41.7, null, null, null, '700m', '1:19.49', null, 42.71],
  [...leeg, '1100m', '2:00.88', 44.48, null, null, null, '1100m', '2:03.30', null, 43.81],
  [...leeg, '1500m', '2:45.06', 44.18, null, null, null, '1500m', '2:48.26', null, 44.96],
  [],
  [...leeg, 'Alleen Ik', null, null, null, null, null],
  [...leeg, '300m', '40.00'],
  [...leeg, '1500m', '3:00.00'],
]

test('tijden en namen', () => {
  assert.equal(leesExcelTijd('1:00.99'), 6099)
  assert.equal(leesExcelTijd('13.24'), 1324)
  assert.equal(leesExcelTijd('DQ'), undefined)
  assert.equal(leesExcelTijd(undefined), undefined)
  assert.ok(zelfdeNaam('Ramona van Leeuwen- van Noort', 'Ramona Leeuwen-Noort'))
  assert.ok(zelfdeNaam('Zhara de Blaeij', 'Zhara Blaeij'))
  assert.ok(!zelfdeNaam('Jan Jansen', 'Piet Jansen'))
  assert.ok(!zelfdeNaam('', 'Jan'))
})

test('uitslag-Excel: passages per schaatser, ook bij een paar met één schaatser', () => {
  const p = leesKnsbExcel(maakExcel(blad))
  assert.deepEqual(p.map(x => x.naam), ['Renske Krom', 'Mark Peters', 'Alleen Ik'])
  assert.deepEqual(p[0], { naam: 'Renske Krom', meters: [300, 700, 1100, 1500], tijden: [3470, 7640, 12088, 16506] })
  assert.deepEqual(p[1]!.tijden, [3678, 7949, 12330, 16826])
  assert.deepEqual(p[2]!.meters, [300, 1500])
})

test('een rit krijgt alleen tussentijden bij een eenduidige treffer', () => {
  const p: Passages[] = [
    { naam: 'Renske Krom', meters: [300, 700, 1100, 1500], tijden: [3470, 7640, 12088, 16506] },
    { naam: 'Mark Peters', meters: [300, 700, 1100, 1500], tijden: [3678, 7949, 12330, 16826] },
  ]
  const zoek = { naam: 'Renske Krom', afstand: 1500, eindtijd: 16506 }
  assert.deepEqual(zoekTussentijden(p, zoek), [3470, 7640, 12088])
  assert.equal(zoekTussentijden(p, { ...zoek, eindtijd: 16507 }), undefined) // andere eindtijd
  assert.equal(zoekTussentijden(p, { ...zoek, afstand: 1000 }), undefined) // andere afstand
  assert.equal(zoekTussentijden(p, { ...zoek, naam: 'Mark Peters' }), undefined) // andere naam bij deze eindtijd
  assert.equal(zoekTussentijden([...p, { ...p[0]!, tijden: [3500, 7640, 12088, 16506] }], zoek), undefined) // twee verschillende treffers
  assert.equal(zoekTussentijden([{ naam: 'Renske Krom', meters: [300, 1500], tijden: [3470, 16506] }], zoek), undefined) // verkeerde meetpunten
})

test('tussentijden worden alleen aangevuld, nooit overschreven', () => {
  const db = maakDb()
  const ssr = { schaatserId: 1, aangemaaktDoor: 1, bron: 'ssr' as const, status: 'gereden' as const, afstand: 1500, eindtijd: 16506 }
  db.insert(schema.rit).values([
    { ...ssr, id: 1, naam: 'Cup', datum: '2026-12-06' },
    { ...ssr, id: 2, naam: 'Cup', datum: '2026-12-06' }, // heeft al eigen tijden
    { ...ssr, id: 3, naam: 'Andere dag', datum: '2026-11-01' },
    { ...ssr, id: 4, naam: 'Kort', datum: '2026-12-06', afstand: 300, eindtijd: 3000 }, // 300 m heeft geen tussentijden
  ]).run()
  db.insert(schema.tussentijd).values({ ritId: 2, volgnummer: 1, tijd: 3333 }).run()
  const passages: Passages[] = [{ naam: 'Renske Krom', meters: [300, 700, 1100, 1500], tijden: [3470, 7640, 12088, 16506] }]
  const wedstrijden = [{ id: 'x', start: '2026-12-06', einde: '2026-12-06', passages }]

  assert.equal(verwerkTussentijden(db, 1, 'Renske Krom', wedstrijden), 1)
  const tijden = (ritId: number) => db.select().from(schema.tussentijd).all().filter(t => t.ritId === ritId).map(t => [t.volgnummer, t.tijd])
  assert.deepEqual(tijden(1), [[1, 3470], [2, 7640], [3, 12088]])
  assert.deepEqual(tijden(2), [[1, 3333]])
  assert.deepEqual(tijden(3), [])
  assert.deepEqual(tijden(4), [])
  assert.equal(verwerkTussentijden(db, 1, 'Renske Krom', wedstrijden), 0) // tweede keer niets meer te doen
})
