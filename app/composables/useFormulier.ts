type Fout = { statusCode?: number, data?: { message?: string, data?: { velden?: Record<string, string>, nietBevestigd?: boolean } } }

/** Verstuurt een formulier en houdt bij of het bezig is en welke fouten er zijn. */
export function useFormulier() {
  const bezig = ref(false)
  const melding = ref('')
  const velden = ref<Record<string, string>>({})
  const fout = ref<Fout>()
  const antwoord = shallowRef<unknown>()

  /** Geeft true als het gelukt is. */
  async function verstuur(url: string, body: Record<string, unknown> = {}, method: 'POST' | 'PUT' = 'POST') {
    if (bezig.value) return false
    bezig.value = true
    melding.value = ''
    velden.value = {}
    fout.value = undefined
    try {
      antwoord.value = await $fetch<unknown>(url, { method, body })
      return true
    }
    catch (e) {
      fout.value = e as Fout
      velden.value = fout.value.data?.data?.velden ?? {}
      if (!Object.keys(velden.value).length) melding.value = fout.value.data?.message || 'Er ging iets mis. Probeer het opnieuw.'
      return false
    }
    finally { bezig.value = false }
  }
  return { bezig, melding, velden, fout, antwoord, verstuur }
}
