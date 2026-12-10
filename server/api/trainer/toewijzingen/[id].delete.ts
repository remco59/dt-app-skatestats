export default defineEventHandler(async (event) => {
  const { trainerId, t } = await vereisToewijzingVanSchaatser(event)
  if (t.eigenaarId !== trainerId) throw createError({ statusCode: 403, message: 'Alleen de maker mag dit.' })
  verwijderToewijzing(useDb(), t.id)
  return { ok: true }
})
