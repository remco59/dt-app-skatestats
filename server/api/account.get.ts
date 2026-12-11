/** De eigen accountgegevens, voor het profielkaartje en de profielpagina. */
export default defineEventHandler(async (event) => {
  const g = await vereisGebruiker(event)
  return { naam: `${g.voornaam} ${g.achternaam}`, initialen: `${[...g.voornaam][0] ?? ''}${[...g.achternaam][0] ?? ''}`.toUpperCase(), email: g.email, slug: slugVan(`${g.voornaam} ${g.achternaam}`, g.id) }
})
