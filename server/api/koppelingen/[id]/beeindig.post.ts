export default defineEventHandler(async (event) => {
  const g = await vereisGebruiker(event)
  if (!beeindigKoppeling(useDb(), Number(getRouterParam(event, 'id')), g.id)) throw createError({ statusCode: 404, message: 'Deze koppeling bestaat niet (meer).' })
  return { ok: true }
})
