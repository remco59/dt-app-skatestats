// SpeedSkatingResults (ADR-007): alleen de openbare JSON-API, geen scraping. Gratis voor niet-commercieel gebruik, met bronvermelding.
const API = 'https://speedskatingresults.com/api/json'

export type SsrSchaatser = { id: number, naam: string, land: string, geslacht: string, categorie: string }
export type SsrResultaat = { afstand: number, tijd: number, datum: string, locatie: string, naam: string, wedstrijdId: number, ritId: number }

/** "1.18,40" naar 7840 honderdsten. Geeft undefined als er geen tijd staat, bijvoorbeeld bij een diskwalificatie. */
export function leesSsrTijd(tijd: unknown): number | undefined {
  const m = /^(?:(\d+)\.)?(\d{1,2}),(\d{2})\d*$/.exec(String(tijd).trim())
  if (!m) return
  const t = Number(m[1] ?? 0) * 6000 + Number(m[2]) * 100 + Number(m[3])
  return t || undefined
}

/** Wedstrijd en rit staan alleen in de link: de parameters e en r (ADR-014). */
export function leesSsrLink(link: unknown) {
  try {
    const q = new URL(String(link)).searchParams
    const [wedstrijdId, ritId] = [Number(q.get('e')), Number(q.get('r'))]
    if (Number.isInteger(wedstrijdId) && wedstrijdId > 0 && Number.isInteger(ritId) && ritId > 0) return { wedstrijdId, ritId }
  }
  catch { /* geen geldige link */ }
}

// SSR kent geen accenten in zoekopdrachten en bewaart tussenvoegsels niet altijd: "de Vries" staat er ook als "Vries".
const VOEGSELS = /^(?:(?:van|de|der|den|het|ten|ter|te|in|op|'t|el|von)\s+)+/i
export function zoekAchternamen(achternaam: string): string[] {
  const vol = achternaam.normalize('NFD').replace(/\p{M}/gu, '').trim()
  return [...new Set([vol, vol.replace(VOEGSELS, '')])].filter(Boolean)
}

const vraag = <T>(pad: string, query: Record<string, string | number>) =>
  $fetch<T>(`${API}/${pad}.php`, { query, responseType: 'json', timeout: 15_000, retry: 1 })

type RuweSchaatser = { id: number, familyname: string, givenname: string, suffix?: string, country?: string, gender?: string, category?: string | number }

export async function zoekSsr(voornaam: string, achternaam: string): Promise<SsrSchaatser[]> {
  const gevonden = new Map<number, SsrSchaatser>()
  const givenname = voornaam.normalize('NFD').replace(/\p{M}/gu, '').trim()
  for (const familyname of zoekAchternamen(achternaam)) {
    const { skaters } = await vraag<{ skaters: RuweSchaatser[] }>('skater_lookup', { familyname, givenname })
    for (const s of skaters ?? []) {
      gevonden.set(s.id, {
        id: s.id,
        naam: `${s.givenname} ${s.familyname}${s.suffix ? ` (${s.suffix})` : ''}`,
        land: s.country ?? '',
        geslacht: s.gender === 'f' ? 'vrouw' : s.gender === 'm' ? 'man' : '',
        categorie: String(s.category ?? ''),
      })
    }
  }
  return [...gevonden.values()].slice(0, 30)
}

type RuwResultaat = { time: string, date: string, location?: string, name?: string, link: string }

export async function haalSsrResultaten(skaterId: string): Promise<SsrResultaat[]> {
  const alles: SsrResultaat[] = []
  // Een voor een, om de site niet te belasten.
  for (const afstand of AFSTANDEN) {
    const { results } = await vraag<{ results: RuwResultaat[] }>('skater_results', { skater: skaterId, distance: afstand })
    for (const r of results ?? []) {
      const tijd = leesSsrTijd(r.time)
      const ids = leesSsrLink(r.link)
      if (!tijd || !ids || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) continue
      alles.push({ afstand, tijd, datum: r.date, locatie: r.location ?? '', naam: r.name || 'Wedstrijd', ...ids })
    }
  }
  return alles
}
