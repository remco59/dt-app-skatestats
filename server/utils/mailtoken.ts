import { createHash, randomBytes } from 'node:crypto'
import { and, eq, gt, isNull } from 'drizzle-orm'
import { type gebruiker, mailtoken } from '../database/schema'

const UUR = 60 * 60 * 1000
const GELDIG = { verificatie: 24 * UUR, herstel: UUR }
type Type = keyof typeof GELDIG

const hash = (token: string) => createHash('sha256').update(token).digest('hex')

/** Maakt een nieuw token; eerdere ongebruikte tokens van hetzelfde type vervallen. */
function maakToken(gebruikerId: number, type: Type) {
  const token = randomBytes(32).toString('base64url')
  useDb().transaction((tx) => {
    tx.update(mailtoken).set({ gebruiktOp: new Date() })
      .where(and(eq(mailtoken.gebruikerId, gebruikerId), eq(mailtoken.type, type), isNull(mailtoken.gebruiktOp))).run()
    tx.insert(mailtoken).values({ gebruikerId, type, token: hash(token), verlooptOp: new Date(Date.now() + GELDIG[type]) }).run()
  })
  return token
}

/** Verbruikt een token en geeft de gebruiker, of undefined als het token niet (meer) geldig is. */
export function gebruikToken(token: string, type: Type) {
  const nu = new Date()
  return useDb().update(mailtoken).set({ gebruiktOp: nu })
    .where(and(eq(mailtoken.token, hash(token)), eq(mailtoken.type, type), isNull(mailtoken.gebruiktOp), gt(mailtoken.verlooptOp, nu)))
    .returning({ gebruikerId: mailtoken.gebruikerId }).get()?.gebruikerId
}

type Ontvanger = Pick<typeof gebruiker.$inferSelect, 'id' | 'email' | 'voornaam'>

export function stuurVerificatie(g: Ontvanger) {
  const link = `${useRuntimeConfig().siteUrl}/bevestigen?token=${maakToken(g.id, 'verificatie')}`
  stuurMail(g.email, 'Bevestig je e-mailadres', `Hoi ${g.voornaam},\n\nKlik op deze link om je account te activeren (24 uur geldig):\n${link}`)
}

export function stuurHerstel(g: Ontvanger) {
  const link = `${useRuntimeConfig().siteUrl}/nieuw-wachtwoord?token=${maakToken(g.id, 'herstel')}`
  stuurMail(g.email, 'Nieuw wachtwoord instellen', `Hoi ${g.voornaam},\n\nVia deze link stel je een nieuw wachtwoord in (1 uur geldig):\n${link}`)
}
