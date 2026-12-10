export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'trainer')
  const volgende = plusDagen(maandagVan(vandaag()), 7)
  return schaatsersVan(useDb(), g.id).map((s) => {
    const o = overzichtVan(s.id, 1)
    return {
      id: s.id, naam: s.naam, open: o.trainingen.length,
      laatste: o.resultaten[0] ?? null,
      wedstrijdVolgendeWeek: o.wedstrijden.some(w => w.datum >= volgende && w.datum <= plusDagen(volgende, 6)),
    }
  })
})
