// Regel B: een eigen, niet gevalideerde schatting (ADR-011).
import { snelste } from './afstanden'

/** Een seizoen loopt van 1 juli t/m 30 juni en heet naar het jaar waarin het begint. */
export function seizoen(datum: string): number {
  const [jaar, maand] = datum.split('-').map(Number) as [number, number]
  return maand >= 7 ? jaar : jaar - 1
}
export const eindeSeizoen = (datum: string) => `${seizoen(datum) + 1}-06-30`

/** Beste tijd en verbetering per seizoen (negatief = langzamer geworden). Verbetering is null bij minder dan twee seizoenen. */
export function berekenBasis(resultaten: { datum: string, tijd: number }[]): { beste: number | null, verbetering: number | null } {
  const besten = new Map<number, number>()
  for (const r of resultaten) {
    const s = seizoen(r.datum)
    besten.set(s, Math.min(besten.get(s) ?? Infinity, r.tijd))
  }
  if (!besten.size) return { beste: null, verbetering: null }
  const jaren = [...besten.keys()].sort((a, b) => a - b)
  const [eerste, laatste] = [jaren[0]!, jaren.at(-1)!]
  return {
    beste: Math.min(...besten.values()),
    verbetering: eerste === laatste ? null : (besten.get(eerste)! - besten.get(laatste)!) / (laatste - eerste),
  }
}

/** Aantal seizoenen van `nu` tot de einddatum, in dagen gerekend (K56). Zonder einddatum telt het als 1 (K13). */
export function seizoenenTot(nu: string, einddatum: string | null): number {
  return einddatum === null ? 1 : Math.max(0, (Date.parse(einddatum) - Date.parse(nu)) / 86400000 / 365)
}

/** De realistische tijd in honderdsten, of null als er te weinig gegevens zijn of de uitkomst onmogelijk snel is. */
export function realistischeTijd(afstand: number, b: { beste: number | null, verbetering: number | null }, nu: string, einddatum: string | null): number | null {
  if (b.beste === null || b.verbetering === null) return null
  const tijd = Math.round(b.beste - b.verbetering * seizoenenTot(nu, einddatum))
  return tijd < snelste(afstand) ? null : tijd
}
