import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const { token, accepteren } = await leesInvoer(event, z.object({ token: zToken, accepteren: z.boolean() }))
  return { uitkomst: beantwoordUitnodiging(useDb(), token, g.id, accepteren) }
})
