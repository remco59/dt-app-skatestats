import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from '../server/database/schema'
import { verwerkResultaten } from '../server/utils/resultaten'
import { leesSsrLink, leesSsrTijd, zoekAchternamen } from '../server/utils/ssr'
import { toonDatum, toonTijd } from '../shared/utils/tijd'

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
