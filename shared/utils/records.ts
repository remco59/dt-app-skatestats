import { seizoen } from './realistisch'

type Gereden = { id: number, datum: string, afstand: number, eindtijd: number | null }
type Tijd = { tijd: number, datum: string }
export type Records = { pr: boolean, sb: boolean, vorigePr: Tijd | null, vorigeSb: Tijd | null }

/**
 * Per rit: was het toen een PR of SB, en met welke tijd wordt vergeleken (K66)?
 * Binnen één dag is de volgorde van ritten onbekend. Alleen de snelste rit van die dag kan een PR of SB zijn;
 * een langzamere rit op die dag wordt vergeleken met de beste tijd tot en met die dag.
 */
export function berekenRecords(ritten: Gereden[]): Map<number, Records> {
  const uit = new Map<number, Records>()
  const lijst = ritten.filter((r): r is Gereden & { eindtijd: number } => r.eindtijd !== null)
    .sort((a, b) => a.datum.localeCompare(b.datum) || a.eindtijd - b.eindtijd || a.id - b.id) // snelste van de dag eerst
  const pr = new Map<number, Tijd>()
  const sb = new Map<string, Tijd>()
  for (const r of lijst) {
    const sleutel = `${r.afstand}-${seizoen(r.datum)}`
    const vorigePr = pr.get(r.afstand) ?? null
    const vorigeSb = sb.get(sleutel) ?? null
    const isPr = !vorigePr || r.eindtijd < vorigePr.tijd
    const isSb = !vorigeSb || r.eindtijd < vorigeSb.tijd
    uit.set(r.id, { pr: isPr, sb: isSb, vorigePr, vorigeSb })
    const nu = { tijd: r.eindtijd, datum: r.datum }
    if (isPr) pr.set(r.afstand, nu)
    if (isSb) sb.set(sleutel, nu)
  }
  return uit
}
