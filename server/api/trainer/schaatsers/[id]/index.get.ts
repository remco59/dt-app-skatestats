export default defineEventHandler(async (event) => {
  const { schaatser } = await vereisMijnSchaatser(event)
  return { ...schaatser, ...overzichtVan(schaatser.id, 1000) }
})
