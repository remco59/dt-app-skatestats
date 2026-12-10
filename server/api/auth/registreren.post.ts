import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { gebruiker, schaatser, supporter, trainer } from '../../database/schema'

const vorm = z.object({
  voornaam: zTekst(),
  achternaam: zTekst(),
  gebruikersnaam: zTekst(30).toLowerCase().regex(/^[a-z0-9._-]{3,30}$/, '3 tot 30 letters, cijfers, punten of streepjes.'),
  email: zEmail,
  wachtwoord: zWachtwoord,
  rollen: z.array(z.enum(ROLLEN)).min(1, 'Kies minstens één rol.').transform(r => [...new Set(r)]),
  // Alleen voor schaatsers; bij een ander wordt de datum niet gevraagd en niet bewaard.
  geboortedatum: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  telPoging(`registreren:${getRequestIP(event)}`, 20, 60)
  const v = await leesInvoer(event, vorm)
  if (v.rollen.includes('schaatser')) {
    const u = zGeboortedatum.safeParse(v.geboortedatum)
    if (!u.success) throw veldFout({ geboortedatum: u.error.issues[0]!.message })
  }
  const db = useDb()
  if (db.select().from(gebruiker).where(eq(gebruiker.gebruikersnaam, v.gebruikersnaam)).get())
    throw veldFout({ gebruikersnaam: 'Deze gebruikersnaam is al bezet.' })

  const wachtwoordHash = await hashPassword(v.wachtwoord)
  // Bestaat het e-mailadres al, dan vertellen we dat alleen aan de eigenaar van dat adres, niet op het scherm.
  const bestaand = db.select().from(gebruiker).where(eq(gebruiker.email, v.email)).get()
  if (bestaand) {
    stuurMail(v.email, 'Je hebt al een account', `Iemand probeerde met dit e-mailadres een account te maken, maar je hebt er al een. Je gebruikersnaam is ${bestaand.gebruikersnaam}.`)
    return { ok: true }
  }
  const nieuw = db.transaction((tx) => {
    const g = tx.insert(gebruiker).values({ gebruikersnaam: v.gebruikersnaam, voornaam: v.voornaam, achternaam: v.achternaam, email: v.email, wachtwoordHash }).returning().get()
    if (v.rollen.includes('schaatser')) tx.insert(schaatser).values({ gebruikerId: g.id, geboortedatum: v.geboortedatum! }).run()
    if (v.rollen.includes('trainer')) tx.insert(trainer).values({ gebruikerId: g.id }).run()
    if (v.rollen.includes('supporter')) tx.insert(supporter).values({ gebruikerId: g.id }).run()
    return g
  })
  stuurVerificatie(nieuw)
  return { ok: true }
})
