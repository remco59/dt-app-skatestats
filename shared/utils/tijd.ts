/** Honderdsten naar leesbaar: 7840 wordt "1:18.40", 3920 wordt "39.20". */
export function toonTijd(honderdsten: number): string {
  const min = Math.floor(honderdsten / 6000)
  const sec = (honderdsten % 6000) / 100
  return min ? `${min}:${sec.toFixed(2).padStart(5, '0')}` : sec.toFixed(2)
}

const MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
const DAGEN = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za']

/** "2026-10-12" wordt "12 okt", met jaartal als het een ander jaar is. */
export function toonDatum(datum: string, metDag = false): string {
  const [j, m, d] = datum.split('-').map(Number) as [number, number, number]
  const dag = metDag ? `${DAGEN[new Date(Date.UTC(j, m - 1, d)).getUTCDay()]} ` : ''
  return `${dag}${d} ${MAANDEN[m - 1]}${j === new Date().getFullYear() ? '' : ` ${j}`}`
}

/** Verschil in honderdsten met teken: 120 wordt "+1.20". */
export function toonVerschil(h: number): string {
  return `${h > 0 ? '+' : h < 0 ? '-' : ''}${toonTijd(Math.abs(h))}`
}

/** Ingetypte tijd naar honderdsten. Accepteert 1:18.40, 1.18,40, 39.20 en 39,2. */
export function leesTijd(invoer: string): number | undefined {
  const m = /^(?:(\d{1,2})[:.])?(\d{1,2})[.,](\d{1,2})$/.exec(invoer.trim())
  if (!m) return
  const sec = Number(m[2])
  if (m[1] !== undefined && sec > 59) return
  return Number(m[1] ?? 0) * 6000 + sec * 100 + Number(m[3]!.padEnd(2, '0'))
}

/** Een moment als JJJJ-MM-DD. */
export function datumVan(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** De datum van vandaag als JJJJ-MM-DD. */
export const vandaag = () => datumVan(new Date())
