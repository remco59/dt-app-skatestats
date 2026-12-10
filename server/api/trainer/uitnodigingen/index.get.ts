import { desc, eq } from 'drizzle-orm'
import { uitnodiging } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'trainer')
  return useDb().select().from(uitnodiging).where(eq(uitnodiging.trainerId, g.id)).orderBy(desc(uitnodiging.id)).all().map(u => ({
    id: u.id,
    status: uitnodigingStatus(u),
    verstuurd: datumVan(u.aangemaaktOp),
    // Wanneer de status veranderde, of tot wanneer de link geldig is
    datum: datumVan(u.gebruiktOp ?? u.geweigerdOp ?? u.ingetrokkenOp ?? u.verlooptOp),
  }))
})
