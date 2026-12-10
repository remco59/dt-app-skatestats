export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const db = useDb()
  const s = openbareSchaatser(db, g.id)
  return { instellingen: instellingenVan(db, g.id), land: s?.land ?? null, slug: s?.slug ?? slugVan(naamVan(g), g.id) }
})
