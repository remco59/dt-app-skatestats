<script setup lang="ts">
// Scherm 6 en de rechterkant van D1. Alles is alleen om te lezen, behalve plannen.
import type { InternalApi } from 'nitropack'

const props = defineProps<{ id: number }>()
const emit = defineEmits<{ wissel: [] }>()
const url = `/api/trainer/schaatsers/${props.id}`
const { data: s, refresh } = await useFetch<InternalApi['/api/trainer/schaatsers/:id']['get']>(url, { key: `schaatser-${props.id}` })
const tab = ref<'doel' | 'trainingen' | 'resultaten'>('doel')
const formulier = ref<'wedstrijd' | 'beeindigen'>()
const ritId = ref<number>()
const toewijzingId = ref<number>()
const weg = ref<{ id: number, naam: string }>()
const aantal = ref(5)
const fout = ref('')

async function ververs() {
  formulier.value = toewijzingId.value = weg.value = undefined
  await refresh()
  emit('wissel')
}
async function beeindigd() {
  clearNuxtData(`schaatser-${props.id}`)
  await refreshNuxtData('schaatsers')
  await navigateTo('/')
}
async function verwijder() {
  fout.value = ''
  try { await $fetch(`${url}/ritten/${weg.value!.id}`, { method: 'DELETE' }) }
  catch { fout.value = 'Verwijderen is niet gelukt.' }
  await ververs()
}
</script>

<template>
  <div class="stapel">
    <NuxtLink to="/" class="terug">‹ Dashboard</NuxtLink>
    <p v-if="!s">Deze schaatser is niet (meer) aan je gekoppeld.</p>
    <template v-else>
      <div>
        <h1>{{ s.naam }}</h1>
        <p class="zacht">Gekoppeld sinds {{ toonDatum(s.sinds) }}</p>
      </div>
      <p v-if="fout" class="fout" role="alert">{{ fout }}</p>
      <Tabs v-model="tab" class="tabs-mobiel" naam="Onderdeel" :opties="[['doel', 'Doel'], ['trainingen', 'Trainingen'], ['resultaten', 'Resultaten']]" />
      <div class="kolommen">
        <section :class="{ verborgen: tab !== 'doel' }">
          <h2>Doel vs beste tijd</h2>
          <table v-if="s.afstanden.length">
            <thead><tr><th scope="col">Afstand</th><th scope="col">Doel</th><th scope="col">Beste</th></tr></thead>
            <tbody>
              <tr v-for="a in s.afstanden" :key="a.afstand">
                <th scope="row">{{ a.afstand }} m</th>
                <td class="tijd zacht">{{ a.doel ? toonTijd(a.doel) : '–' }}</td>
                <td class="tijd">{{ a.beste ? toonTijd(a.beste) : '–' }}</td>
              </tr>
            </tbody>
          </table>
          <p v-else class="zacht">Nog geen resultaten of doelen.</p>
        </section>
        <section :class="{ verborgen: tab !== 'trainingen' }">
          <h2>Open trainingen</h2>
          <ul v-if="s.trainingen.length">
            <li v-for="t in s.trainingen" :key="t.id"><button class="rij" @click="toewijzingId = t.id"><span>{{ t.naam }}</span><span class="zacht">{{ toonDatum(t.datum, true) }} ›</span></button></li>
          </ul>
          <p v-else class="zacht">Geen open trainingen.</p>
        </section>
        <section :class="{ verborgen: tab !== 'resultaten' }">
          <h2>Laatste resultaten</h2>
          <ul v-if="s.resultaten.length">
            <li v-for="r in s.resultaten.slice(0, aantal)" :key="r.id"><button class="rij" @click="ritId = r.id"><span>{{ r.afstand }} m <span class="tijd">{{ toonTijd(r.tijd!) }}</span></span><span class="zacht">{{ toonDatum(r.datum) }} ›</span></button></li>
          </ul>
          <p v-else class="zacht">Nog geen resultaten.</p>
          <button v-if="s.resultaten.length > aantal" class="link" @click="aantal += 20">Meer tonen</button>
          <BronSsr v-if="s.resultaten.some(r => r.bron === 'ssr')" />
        </section>
        <section>
          <h2>Geplande wedstrijden</h2>
          <ul v-if="s.wedstrijden.length">
            <li v-for="w in s.wedstrijden" :key="w.id" class="wedstrijd"><span><strong>{{ w.naam }}</strong><small class="zacht">{{ [toonDatum(w.datum, true), `${w.afstand} m`, w.locatie].filter(Boolean).join(' · ') }}</small></span><button class="link" @click="weg = w">Verwijderen</button></li>
          </ul>
          <p v-else class="zacht">Geen wedstrijd gepland.</p>
        </section>
      </div>
      <div class="knoppen">
        <button class="knop" @click="formulier = 'wedstrijd'">Wedstrijd inplannen</button>
        <button class="knop tweede" @click="formulier = 'beeindigen'">Koppeling beëindigen</button>
      </div>

      <WedstrijdFormulier v-if="formulier === 'wedstrijd'" status="gepland" :schaatsers="[s]" @sluit="formulier = undefined" @klaar="ververs" />
      <BeeindigFormulier v-if="formulier === 'beeindigen'" :koppeling-id="s.koppelingId" :naam="s.naam" kijker="trainer" @sluit="formulier = undefined" @klaar="beeindigd" />
      <RitVenster v-if="ritId" :url="`${url}/ritten/${ritId}`" @sluit="ritId = undefined" />
      <ToewijzingVenster v-if="toewijzingId" :id="toewijzingId" @sluit="toewijzingId = undefined" @klaar="ververs" />
      <Venster v-if="weg" titel="Wedstrijd verwijderen" @sluit="weg = undefined">
        <div class="stapel">
          <p>Weet je zeker dat je <strong>{{ weg.naam }}</strong> van {{ s.naam }} wilt verwijderen? Dit kun je niet terugdraaien.</p>
          <button class="knop" @click="verwijder">Ja, verwijder</button>
          <button class="knop tweede" @click="weg = undefined">Annuleren</button>
        </div>
      </Venster>
    </template>
  </div>
</template>

<style scoped>
.kolommen { display: grid; gap: 1.5rem; }
section { display: flex; flex-direction: column; gap: .5rem; min-width: 0; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: .5rem .25rem; text-align: right; border-bottom: 1px solid var(--lijn); }
th:first-child { text-align: left; }
thead th { font-size: .85rem; font-weight: 500; color: var(--zacht); border-bottom: 2px solid var(--tekst); }
ul { list-style: none; margin: 0; padding: 0; }
li { border-bottom: 1px solid var(--lijn); }
.rij, .wedstrijd { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 1rem; padding: .6rem .25rem; }
.rij { border: 0; background: none; text-align: left; cursor: pointer; }
.rij:hover { background: var(--vlak); }
.rij > :last-child { white-space: nowrap; }
small { display: block; }
.knoppen { display: grid; gap: .6rem; max-width: 20rem; }
button.link { align-self: start; }
@media (max-width: 55.99rem) { .verborgen { display: none; } }
@media (min-width: 56rem) {
  .terug, .tabs-mobiel { display: none; }
  .knoppen { grid-template-columns: 1fr 1fr; max-width: 32rem; }
}
@media (min-width: 72rem) { .kolommen { grid-template-columns: 1fr 1fr; gap: 2rem 2.5rem; } }
@media (min-width: 150rem) { .kolommen { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
</style>
