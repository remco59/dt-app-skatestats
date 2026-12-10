// Meters tot de eerste passage; daarna elke 400 m (ADR-015). 100 en 300 m hebben geen tussentijden.
const OPENING: Record<number, number> = { 500: 100, 1000: 200, 1500: 300, 3000: 200, 5000: 200, 10000: 400 }

/** Alle meetpunten in meters, met de finish als laatste. Bijvoorbeeld 1000 m: 200, 600, 1000. */
export function meetpunten(afstand: number): number[] {
  const opening = OPENING[afstand]
  if (!opening) return [afstand]
  const punten = []
  for (let m = opening; m <= afstand; m += 400) punten.push(m)
  return punten
}

export type Ronde = { meter: number, tijd: number, ronde: number, verval: number | null, vsGemiddeld: number | null }

/**
 * Rekent rondetijden en verval uit (ADR-020). De opening telt niet mee.
 * `tussentijden` zijn de doorlopende tijden zonder de finish. Bij minder dan twee volle ronden is er geen verval.
 */
export function berekenRondes(afstand: number, eindtijd: number, tussentijden: number[]): { rondes: Ronde[], gemiddeldVerval: number | null } {
  const punten = meetpunten(afstand)
  if (punten.length < 2 || tussentijden.length !== punten.length - 1) return { rondes: [], gemiddeldVerval: null }
  const tijden = [...tussentijden, eindtijd]
  const stukken = tijden.map((t, i) => t - (tijden[i - 1] ?? 0))
  const vol = stukken.slice(1)
  const gemiddeld = vol.reduce((a, b) => a + b, 0) / vol.length
  const genoeg = vol.length >= 2
  return {
    rondes: stukken.map((ronde, i) => ({
      meter: punten[i]!,
      tijd: tijden[i]!,
      ronde,
      verval: genoeg && i >= 2 ? ronde - stukken[i - 1]! : null,
      vsGemiddeld: genoeg && i >= 1 ? Math.round(ronde - gemiddeld) : null,
    })),
    gemiddeldVerval: genoeg ? Math.round((vol.at(-1)! - vol[0]!) / (vol.length - 1)) : null,
  }
}
