import { eq } from 'drizzle-orm'
import { schaatser } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const s = useDb().select().from(schaatser).where(eq(schaatser.gebruikerId, g.id)).get()!
  return { voornaam: g.voornaam, achternaam: g.achternaam, ssrSkaterId: s.ssrSkaterId }
})
