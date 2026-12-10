import { eq } from 'drizzle-orm'
import { rit } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const r = await vereisMijnRit(event)
  // Een SSR-resultaat zou bij de volgende ronde vanzelf terugkomen.
  if (r.bron === 'ssr') throw createError({ statusCode: 400, message: 'Een resultaat van SpeedSkatingResults kun je niet verwijderen.' })
  const db = useDb()
  metHerberekening(db, r.schaatserId, () => db.delete(rit).where(eq(rit.id, r.id)).run())
  return { ok: true }
})
