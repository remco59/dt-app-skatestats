export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'trainer')
  telPoging(`uitnodigen:${g.id}`, 30, 60)
  return { link: `${useRuntimeConfig().siteUrl}/uitnodiging/${maakUitnodiging(useDb(), g.id).token}` }
})
