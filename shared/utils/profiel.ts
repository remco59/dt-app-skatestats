// De openbare link van een schaatser: naam plus nummer, bijvoorbeeld /s/anna-de-vries-12 (K58).
// Alleen het nummer telt; klopt de naam niet meer, dan stuurt de pagina door naar de juiste link.
export function slugVan(naam: string, id: number) {
  const basis = naam.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `${basis || 'schaatser'}-${id}`
}
export function idUitSlug(slug: string) {
  const id = Number(/-(\d{1,9})$/.exec(slug)?.[1] ?? /^(\d{1,9})$/.exec(slug)?.[1])
  return Number.isInteger(id) && id > 0 ? id : undefined
}

// Wat de schaatser openbaar kan maken (S7, ADR-006). Standaard staat alles uit.
export const ONDERDELEN = ['doeltijd', 'realistische_tijd', 'geboortedatum', 'land', 'trainer'] as const
export type ProfielOnderdeel = typeof ONDERDELEN[number]
export const ONDERDEELNAAM: Record<ProfielOnderdeel, string> = {
  doeltijd: 'Doeltijd', realistische_tijd: 'Realistische tijd', geboortedatum: 'Geboortedatum', land: 'Land', trainer: 'Mijn trainer',
}
