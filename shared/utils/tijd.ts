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
