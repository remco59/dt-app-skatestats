export default defineEventHandler(async (event) => {
  const { trainerId, t } = await vereisToewijzingVanSchaatser(event)
  return { ...t, eigen: t.eigenaarId === trainerId, onderdelen: onderdelenVan(useDb(), t.trainingId) }
})
