export type Onderdeel = { naam: string, herhalingen: number | null, afstandM: number | null, duurS: number | null, rustS: number | null, rustM: number | null }

/** Seconden naar leesbaar: 120 wordt "2 min", 90 wordt "1:30 min", 45 wordt "45 s". */
export function toonDuur(s: number): string {
  if (s < 60) return `${s} s`
  return s % 60 ? `${minSec(s)} min` : `${s / 60} min`
}
export const minSec = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** "2:00" naar seconden. */
export function leesDuur(invoer: string): number | undefined {
  const m = /^(\d{1,3}):([0-5]\d)$/.exec(invoer.trim())
  return m ? Number(m[1]) * 60 + Number(m[2]) : undefined
}

/** Bijvoorbeeld "8 x 400 m, 2 min rust". */
export function toonOnderdeel(o: Onderdeel): string {
  const stuk = o.afstandM ? `${o.afstandM} m` : o.duurS ? toonDuur(o.duurS) : ''
  const kern = o.herhalingen ? (stuk ? `${o.herhalingen} x ${stuk}` : `${o.herhalingen} x`) : stuk
  const rust = o.rustS ? toonDuur(o.rustS) : o.rustM ? `${o.rustM} m` : ''
  return [kern, rust ? `${rust} rust` : ''].filter(Boolean).join(', ')
}
