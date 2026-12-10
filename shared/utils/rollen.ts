export const ROLLEN = ['schaatser', 'trainer', 'supporter'] as const
export type Rol = (typeof ROLLEN)[number]
export const ROLNAAM: Record<Rol, string> = { schaatser: 'Schaatser', trainer: 'Trainer', supporter: 'Supporter' }

export const MINIMUMLEEFTIJD = 16

/** Leeftijd in hele jaren op `vandaag`, voor een datum als JJJJ-MM-DD. */
export function leeftijd(geboortedatum: string, vandaag = new Date()): number {
  const [j, m, d] = geboortedatum.split('-').map(Number) as [number, number, number]
  const jarig = vandaag.getMonth() + 1 > m || (vandaag.getMonth() + 1 === m && vandaag.getDate() >= d)
  return vandaag.getFullYear() - j - (jarig ? 0 : 1)
}
