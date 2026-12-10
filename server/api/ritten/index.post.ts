import { z } from 'zod'
import { rit } from '../../database/schema'

const vorm = z.object({
  status: z.enum(['gepland', 'gereden']),
  naam: zTekst(80),
  afstand: z.literal([...AFSTANDEN], 'Kies een afstand.'),
  datum: z.iso.date('Kies een datum.'),
  locatie: z.string().trim().max(80, 'Maximaal 80 tekens.').optional(),
  eindtijd: z.string().max(20).optional(),
})

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const v = await leesInvoer(event, vorm)
  if (v.status === 'gepland' && v.datum < vandaag()) throw veldFout({ datum: 'Kies vandaag of later.' })
  if (v.status === 'gereden' && (v.datum > vandaag() || v.datum < '1950-01-01')) throw veldFout({ datum: 'Kies vandaag of eerder.' })
  let eindtijd: number | null = null
  if (v.status === 'gereden') {
    eindtijd = leesTijd(v.eindtijd ?? '') ?? null
    if (!eindtijd) throw veldFout({ eindtijd: 'Vul een tijd in, bijvoorbeeld 1:18.40.' })
    // Sneller dan 5 seconden per 100 m kan niemand; dan is er waarschijnlijk iets verkeerd getypt.
    if (eindtijd < v.afstand * 5) throw veldFout({ eindtijd: `Deze tijd is te snel voor ${v.afstand} m.` })
  }
  const r = useDb().insert(rit).values({
    schaatserId: g.id, aangemaaktDoor: g.id, naam: v.naam, afstand: v.afstand, datum: v.datum, locatie: v.locatie || null,
    bron: 'handmatig', status: v.status, eindtijd,
  }).returning().get()
  return { id: r.id }
})
