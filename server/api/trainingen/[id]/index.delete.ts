export default defineEventHandler(async (event) => {
  const t = await vereisEigenTraining(event)
  verwijderToewijzing(useDb(), t.id)
  return { ok: true }
})
