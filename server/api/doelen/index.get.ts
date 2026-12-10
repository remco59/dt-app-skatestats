export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'schaatser')
  const db = useDb()
  const basis = basisPerAfstand(db, g.id)
  return AFSTANDEN.map(afstand => ({
    afstand,
    beste: basis.get(afstand)!.beste,
    verbetering: basis.get(afstand)!.verbetering,
    realistisch: haalRealistisch(db, g.id, afstand, basis),
    // Nieuwste eerst; het eerste is het huidige doel.
    doelen: doelenVan(db, g.id, afstand).map(d => ({ id: d.id, tijd: d.doeltijd, einddatum: d.einddatum, gesteld: datumVan(d.aangemaaktOp) })),
  }))
})
