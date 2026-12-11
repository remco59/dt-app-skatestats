<script setup lang="ts">
// Schermen 9a en 9b, als venster over de pagina (K65)
import type { SsrSchaatser } from '~~/server/utils/ssr'

const emit = defineEmits<{ sluit: [] }>()
const gekoppeld = ref(false) // er was al een profiel
const laadfout = ref(false)

const zoek = useFormulier()
const kies = useFormulier()
const gevonden = ref<SsrSchaatser[]>()
const ander = ref(false) // zoekt op een andere naam
const naam = reactive({ voornaam: '', achternaam: '' })
const gekozen = ref<number>()
const klaar = ref<{ aantal: number | null }>()

async function zoeken() {
  if (await zoek.verstuur('/api/ssr/zoeken', naam)) {
    gevonden.value = zoek.antwoord.value as SsrSchaatser[]
    ander.value = !gevonden.value.length
  }
  else ander.value = true
}
async function ditBenIk(id: number, land: string) {
  gekozen.value = id
  // Het land komt van SSR; het is pas openbaar als de schaatser dat aanzet (14).
  if (await kies.verstuur('/api/ssr/profiel', { skaterId: id, land: /^[A-Z]{3}$/.test(land) ? land : null }, 'PUT')) klaar.value = kies.antwoord.value as { aantal: number | null }
}
function later() {
  localStorage.setItem('ssr-later', '1')
  emit('sluit')
}
onMounted(async () => {
  try {
    const p = await $fetch('/api/ssr/profiel')
    gekoppeld.value = !!p.ssrSkaterId
    naam.voornaam = p.voornaam
    naam.achternaam = p.achternaam
  }
  catch { laadfout.value = true; return }
  await zoeken()
})
</script>

<template>
  <Venster titel="SSR-profiel koppelen" @sluit="emit('sluit')">
    <div class="stapel">
      <p v-if="laadfout" class="fout" role="alert">Je gegevens konden niet worden geladen. Vernieuw de pagina.</p>

      <template v-else-if="klaar">
        <p role="status"><strong>Je profiel is gekoppeld.</strong>
          {{ klaar.aantal === null ? 'Je resultaten konden nu niet worden opgehaald. De app probeert het elk uur opnieuw.' : klaar.aantal === 1 ? 'Er is 1 resultaat opgehaald.' : `Er zijn ${klaar.aantal} resultaten opgehaald.` }}</p>
        <button class="knop" @click="emit('sluit')">Sluiten</button>
      </template>

      <template v-else>
        <p v-if="gekoppeld" class="waarschuwing"><strong>Let op:</strong> kies je een ander profiel, dan verdwijnen de resultaten van je huidige profiel, met de tussentijden die je daarbij hebt ingevuld.</p>
        <p v-if="zoek.bezig.value" role="status">Even zoeken…</p>
        <p v-if="zoek.melding.value" class="fout" role="alert">{{ zoek.melding.value }}</p>
        <p v-if="kies.melding.value" class="fout" role="alert">{{ kies.melding.value }}</p>

        <template v-if="gevonden?.length && !zoek.bezig.value">
          <h2>Ben jij dit?</h2>
          <ul class="lijst">
            <li v-for="s in gevonden" :key="s.id">
              <div>
                <strong>{{ s.naam }}</strong>
                <p class="zacht">{{ [s.land, s.geslacht, s.categorie && `categorie ${s.categorie}`].filter(Boolean).join(' · ') }}</p>
              </div>
              <button class="knop" :disabled="kies.bezig.value" @click="ditBenIk(s.id, s.land)">{{ kies.bezig.value && gekozen === s.id ? 'Ophalen…' : 'Dit ben ik' }}</button>
            </li>
          </ul>
          <p v-if="!ander">Staat je naam er niet bij? <button class="link" @click="ander = true">Zoek op een andere naam</button></p>
        </template>
        <template v-else-if="gevonden && !zoek.bezig.value">
          <h2>Niemand gevonden</h2>
          <p>We vonden geen schaatser met deze naam. Zoek op een andere naam.</p>
        </template>

        <form v-if="ander" class="stapel" novalidate @submit.prevent="zoeken">
          <InvoerVeld v-model="naam.voornaam" label="Voornaam" :fout="zoek.velden.value.voornaam" />
          <InvoerVeld v-model="naam.achternaam" label="Achternaam" :fout="zoek.velden.value.achternaam" />
          <button class="knop" :disabled="zoek.bezig.value">Zoeken</button>
        </form>
        <button v-if="gekoppeld" class="knop tweede" @click="emit('sluit')">Annuleren</button>
        <button v-else class="knop tweede" @click="later">Later</button>
      </template>
      <BronSsr />
    </div>
  </Venster>
</template>

<style scoped>
.lijst { list-style: none; margin: 0; padding: 0; display: grid; gap: .6rem; }
.lijst li { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .9rem 1rem; border: 2px solid var(--lijn); border-radius: var(--straal); }
.lijst .knop { width: auto; padding: .55rem .9rem; white-space: nowrap; }
.waarschuwing { padding: .8rem 1rem; border-left: 5px solid var(--fout); background: var(--vlak); }
</style>
