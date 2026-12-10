import Database from 'better-sqlite3'
import { type BetterSQLite3Database, drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import * as schema from '../database/schema'

let db: BetterSQLite3Database<typeof schema> | undefined

/** Geeft de database. De eerste keer worden ontbrekende tabellen aangemaakt. */
export function useDb() {
  if (db) return db
  const pad = useRuntimeConfig().databasePad
  mkdirSync(dirname(pad), { recursive: true })
  const sqlite = new Database(pad)
  sqlite.pragma('foreign_keys = ON')
  const nieuw = drizzle(sqlite, { schema })
  migrate(nieuw, { migrationsFolder: './server/database/migraties' })
  db = nieuw
  return db
}
