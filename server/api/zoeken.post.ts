import { z } from 'zod'

// POST, zodat de naam niet in de adresbalk of in logboeken komt.
export default defineEventHandler(async (event) => {
  telPoging(`zoeken:${getRequestIP(event)}`, 60, 1)
  const { tekst } = await leesInvoer(event, z.object({ tekst: z.string().trim().min(2, 'Vul minstens 2 letters in.').max(60) }))
  return zoekSchaatsers(useDb(), tekst)
})
