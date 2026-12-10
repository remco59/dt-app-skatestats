import { z } from 'zod'
import { rit } from '../../database/schema'

const vorm = z.object({
  schaatsers: z.array(z.int()).min(1, 'Kies een schaatser.').max(100),
  naam: zTekst(80),
  afstand: z.literal([...AFSTANDEN], 'Kies een afstand.'),
  datum: z.iso.date('Kies een datum.').refine(d => d >= vandaag(), 'Kies vandaag of later.'),
  locatie: z.string().trim().max(80, 'Maximaal 80 tekens.').optional(),
})

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'trainer')
  const v = await leesInvoer(event, vorm)
  vereisGekoppeld(g.id, v.schaatsers)
  useDb().insert(rit).values([...new Set(v.schaatsers)].map(schaatserId => ({
    schaatserId, aangemaaktDoor: g.id, naam: v.naam, afstand: v.afstand, datum: v.datum, locatie: v.locatie || null, bron: 'handmatig' as const, status: 'gepland' as const,
  }))).run()
  return { ok: true }
})
