// Opent de database bij het starten, zodat een fout meteen zichtbaar is.
export default defineNitroPlugin(() => {
  useDb()
})
