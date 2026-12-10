import { z } from 'zod'
import { doel } from '../../database/schema'

const vorm = z.object({
  afstand: z.literal([...AFSTANDEN], 'Kies een afstand.'),
  einddatum: z.iso.date('Kies een datum.'),
  doeltijd: z.string().max(20).optional(),
})

// Een gewijzigd doel is een nieuw doel; het oude blijft terug te zien (ADR-016).
export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const v = await leesInvoer(event, vorm)
  const nu = vandaag()
  if (v.einddatum < nu) throw veldFout({ einddatum: 'Kies vandaag of later.' })
  if (v.einddatum > `${Number(nu.slice(0, 4)) + 10}${nu.slice(4)}`) throw veldFout({ einddatum: 'Kies een datum binnen 10 jaar.' })
  const doeltijd = leesTijd(v.doeltijd ?? '')
  if (!doeltijd) throw veldFout({ doeltijd: 'Vul een tijd in, bijvoorbeeld 1:17.00.' })
  if (doeltijd < snelste(v.afstand)) throw veldFout({ doeltijd: `Deze tijd is te snel voor ${v.afstand} m.` })
  const db = useDb()
  db.insert(doel).values({ schaatserId: g.id, afstand: v.afstand, doeltijd, einddatum: v.einddatum }).run()
  berekenRealistisch(db, g.id, v.afstand)
  return { ok: true }
})
