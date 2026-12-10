// Eenvoudige rem op te veel pogingen. Staat in het geheugen, dus telt opnieuw na een herstart.
const pogingen = new Map<string, { aantal: number, tot: number }>()

export function telPoging(sleutel: string, max: number, minuten: number) {
  const nu = Date.now()
  if (pogingen.size > 5000) for (const [k, v] of pogingen) if (v.tot < nu) pogingen.delete(k)
  const p = pogingen.get(sleutel)
  if (!p || p.tot < nu) pogingen.set(sleutel, { aantal: 1, tot: nu + minuten * 60_000 })
  else if (++p.aantal > max) throw createError({ statusCode: 429, message: 'Te veel pogingen. Probeer het later opnieuw.' })
}

export const wisPogingen = (sleutel: string) => pogingen.delete(sleutel)
