import { z } from 'zod'

// Ook zonder account te bekijken (K24).
export default defineEventHandler(async (event) => {
  const { token } = await leesInvoer(event, z.object({ token: zToken }))
  const db = useDb()
  const r = zoekUitnodiging(db, token)
  if (!r) return { status: 'onbekend' as const, trainer: '', geldigTot: '' }
  if (r.status !== 'open') return { status: r.status, trainer: '', geldigTot: '' }
  const g = (await getUserSession(event)).user ? await vereisGebruiker(event) : undefined
  return {
    status: g?.id === r.u.trainerId ? 'zelf' as const : g && actieveKoppeling(db, r.u.trainerId, g.id) ? 'alGekoppeld' as const : 'open' as const,
    trainer: r.trainer,
    geldigTot: datumVan(r.u.verlooptOp),
  }
})
