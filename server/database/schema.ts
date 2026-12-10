// Datamodel volgens docs/SkateStats_ERD_v0.5.md.
// Afspraken: datums zijn tekst (JJJJ-MM-DD), tijdstippen zijn timestamps,
// en schaatstijden zijn hele honderdsten van seconden (1:18.40 = 7840), zodat rekenen geen afrondfouten geeft.
import { sql } from 'drizzle-orm'
import { type AnySQLiteColumn, check, index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

const id = () => integer().primaryKey({ autoIncrement: true })
const tijdstip = (naam: string) => integer(naam, { mode: 'timestamp' })
const nu = () => new Date()

export const gebruiker = sqliteTable('gebruiker', {
  id: id(),
  voornaam: text().notNull(),
  achternaam: text().notNull(),
  email: text().notNull().unique(), // tevens de inlognaam; altijd in kleine letters
  emailGeverifieerd: integer('email_geverifieerd', { mode: 'boolean' }).notNull().default(false),
  wachtwoordHash: text('wachtwoord_hash').notNull(),
})

// Rollen als subtype-tabellen (ADR-012): één persoon kan meerdere rollen hebben.
export const schaatser = sqliteTable('schaatser', {
  gebruikerId: integer('gebruiker_id').primaryKey().references(() => gebruiker.id, { onDelete: 'cascade' }),
  ssrSkaterId: text('ssr_skater_id'), // niet uniek (ADR-019)
  geboortedatum: text().notNull(),
  land: text(),
})

export const trainer = sqliteTable('trainer', {
  gebruikerId: integer('gebruiker_id').primaryKey().references(() => gebruiker.id, { onDelete: 'cascade' }),
})

export const supporter = sqliteTable('supporter', {
  gebruikerId: integer('gebruiker_id').primaryKey().references(() => gebruiker.id, { onDelete: 'cascade' }),
})

const schaatserId = () => integer('schaatser_id').notNull().references(() => schaatser.gebruikerId, { onDelete: 'cascade' })
const trainerId = () => integer('trainer_id').notNull().references(() => trainer.gebruikerId, { onDelete: 'cascade' })

export const mailtoken = sqliteTable('mailtoken', {
  id: id(),
  gebruikerId: integer('gebruiker_id').notNull().references(() => gebruiker.id, { onDelete: 'cascade' }),
  type: text({ enum: ['verificatie', 'herstel'] }).notNull(),
  token: text().notNull().unique(), // sha256 van het token uit de link
  verlooptOp: tijdstip('verloopt_op').notNull(),
  gebruiktOp: tijdstip('gebruikt_op'),
})

export const profielinstelling = sqliteTable('profielinstelling', {
  id: id(),
  schaatserId: schaatserId(),
  onderdeel: text({ enum: ['doeltijd', 'realistische_tijd', 'geboortedatum', 'land', 'trainer'] }).notNull(),
  openbaar: integer({ mode: 'boolean' }).notNull().default(false),
}, t => [uniqueIndex('profielinstelling_uniek').on(t.schaatserId, t.onderdeel)])

export const koppeling = sqliteTable('koppeling', {
  id: id(),
  trainerId: trainerId(),
  schaatserId: schaatserId(),
  startdatum: text().notNull(),
  status: text({ enum: ['actief', 'beeindigd'] }).notNull().default('actief'),
}, t => [
  uniqueIndex('koppeling_een_actief').on(t.trainerId, t.schaatserId).where(sql`status = 'actief'`),
  check('koppeling_niet_zichzelf', sql`trainer_id <> schaatser_id`),
])

export const uitnodiging = sqliteTable('uitnodiging', {
  id: id(),
  trainerId: trainerId(),
  token: text().notNull().unique(),
  aangemaaktOp: tijdstip('aangemaakt_op').notNull().$defaultFn(nu),
  verlooptOp: tijdstip('verloopt_op').notNull(),
  gebruiktOp: tijdstip('gebruikt_op'),
  ingetrokkenOp: tijdstip('ingetrokken_op'),
  geweigerdOp: tijdstip('geweigerd_op'),
  schaatserId: integer('schaatser_id').references(() => schaatser.gebruikerId), // pas gevuld bij acceptatie
})

export const rit = sqliteTable('rit', {
  id: id(),
  schaatserId: schaatserId(),
  aangemaaktDoor: integer('aangemaakt_door').notNull().references(() => gebruiker.id),
  naam: text().notNull(),
  datum: text().notNull(),
  afstand: integer().notNull(), // in meters
  locatie: text(),
  bron: text({ enum: ['ssr', 'handmatig'] }).notNull(),
  status: text({ enum: ['gepland', 'gereden'] }).notNull(),
  eindtijd: integer(), // honderdsten; leeg zolang gepland
  ssrWedstrijdId: integer('ssr_wedstrijd_id'),
  ssrRitId: integer('ssr_rit_id'),
  // Alleen gevuld als een SSR-resultaat aan een eigen rit is gekoppeld; nodig om dat ongedaan te maken (K39).
  ssrNaam: text('ssr_naam'),
  wasStatus: text('was_status', { enum: ['gepland', 'gereden'] }),
  mogelijkZelfdeAlsId: integer('mogelijk_zelfde_als_id').references((): AnySQLiteColumn => rit.id, { onDelete: 'set null' }),
}, t => [
  uniqueIndex('rit_ssr_uniek').on(t.schaatserId, t.ssrWedstrijdId, t.ssrRitId),
  index('rit_schaatser_datum').on(t.schaatserId, t.datum),
  check('rit_eindtijd_bij_gereden', sql`(status = 'gereden') = (eindtijd is not null)`),
])

export const tussentijd = sqliteTable('tussentijd', {
  id: id(),
  ritId: integer('rit_id').notNull().references(() => rit.id, { onDelete: 'cascade' }),
  volgnummer: integer().notNull(), // 1 = opening, daarna elke 400 m (ADR-015)
  tijd: integer().notNull(), // honderdsten sinds de start
}, t => [uniqueIndex('tussentijd_uniek').on(t.ritId, t.volgnummer)])

export const doel = sqliteTable('doel', {
  id: id(),
  schaatserId: schaatserId(),
  afstand: integer().notNull(),
  doeltijd: integer().notNull(),
  einddatum: text().notNull(),
  aangemaaktOp: tijdstip('aangemaakt_op').notNull().$defaultFn(nu),
})

export const realistischDoel = sqliteTable('realistisch_doel', {
  id: id(),
  schaatserId: schaatserId(),
  doelId: integer('doel_id').references(() => doel.id, { onDelete: 'set null' }),
  afstand: integer().notNull(),
  berekendTot: text('berekend_tot').notNull(),
  realistischeTijd: integer('realistische_tijd').notNull(),
  berekendOp: tijdstip('berekend_op').notNull().$defaultFn(nu),
})

export const training = sqliteTable('training', {
  id: id(),
  eigenaarId: integer('eigenaar_id').references(() => gebruiker.id, { onDelete: 'cascade' }), // leeg = ingebakken template
  naam: text().notNull(),
  omschrijving: text().notNull().default(''),
  isTemplate: integer('is_template', { mode: 'boolean' }).notNull().default(false),
  gedeeld: integer({ mode: 'boolean' }).notNull().default(false),
})

export const trainingsonderdeel = sqliteTable('trainingsonderdeel', {
  id: id(),
  trainingId: integer('training_id').notNull().references(() => training.id, { onDelete: 'cascade' }),
  volgnummer: integer().notNull(),
  naam: text().notNull(),
  herhalingen: integer(),
  afstandM: integer('afstand_m'),
  duurS: integer('duur_s'),
  rustS: integer('rust_s'), // rust is een tijd of een afstand (K57), nooit allebei
  rustM: integer('rust_m'),
}, () => [check('onderdeel_afstand_of_duur', sql`afstand_m is null or duur_s is null`)])

export const trainingstoewijzing = sqliteTable('trainingstoewijzing', {
  id: id(),
  trainingId: integer('training_id').notNull().references(() => training.id),
  schaatserId: schaatserId(),
  datum: text().notNull(),
  tijd: text(), // UU:MM, optioneel
  status: text({ enum: ['open', 'afgevinkt'] }).notNull().default('open'),
  afgevinktOp: tijdstip('afgevinkt_op'),
}, t => [index('toewijzing_schaatser_datum').on(t.schaatserId, t.datum)])

export const volgt = sqliteTable('volgt', {
  id: id(),
  volgerId: integer('volger_id').notNull().references(() => supporter.gebruikerId, { onDelete: 'cascade' }),
  schaatserId: schaatserId(),
}, t => [uniqueIndex('volgt_uniek').on(t.volgerId, t.schaatserId)])
