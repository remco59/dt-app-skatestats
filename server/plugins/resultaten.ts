// Haalt elk uur nieuwe resultaten op bij SpeedSkatingResults (K9).
export default defineNitroPlugin((nitro) => {
  const klok = setInterval(haalAlleResultaten, 60 * 60 * 1000)
  nitro.hooks.hook('close', () => clearInterval(klok))
})
