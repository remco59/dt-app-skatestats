<script setup lang="ts">
// Scherm 12b
const route = useRoute()
const id = Number(route.params.id)
const { data: t, refresh } = await useFetch(`/api/trainingen/${id}`, { key: `training-${id}` })
const week = useState<string>('trainingsweek')
const toonWeek = () => { if (t.value) week.value = maandagVan(t.value.datum) }
// De lijst ernaast hoort bij deze training te passen. Pas na het opstarten: daarvoor geeft Nuxt de oude week terug.
onNuxtReady(toonWeek)

const formulier = ref<'planning' | 'bewerken' | 'kopie' | 'verwijderen'>()
const { melding, verstuur } = useFormulier()

async function ververs() {
  formulier.value = undefined
  await Promise.all([refresh(), refreshNuxtData('trainingen')])
}
async function verplaatst() {
  await ververs()
  toonWeek()
}
async function vink() {
  await verstuur(`/api/trainingen/${id}/afvinken`, { gedaan: t.value?.status === 'open' }, 'PUT')
  await ververs()
}
async function kopieKlaar(nieuw: number) {
  formulier.value = undefined
  await refreshNuxtData('trainingen')
  await navigateTo(`/trainingen/${nieuw}`)
}
async function verwijder() {
  try { await $fetch(`/api/trainingen/${id}`, { method: 'DELETE' }) }
  catch { formulier.value = undefined; melding.value = 'Verwijderen is niet gelukt.'; return }
  await refreshNuxtData('trainingen')
  await navigateTo('/trainingen')
}
</script>

<template>
  <div class="stapel">
    <NuxtLink to="/trainingen" class="terug">‹ Trainingen</NuxtLink>
    <p v-if="!t">Deze training bestaat niet.</p>
    <template v-else>
      <div>
        <h1>{{ t.naam }}</h1>
        <p class="zacht">{{ t.eigen ? 'eigen training' : `van ${t.maker}` }}</p>
      </div>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <div class="stapel delen">
        <div class="links">
          <div class="wanneer">
            <div><p class="zacht">Datum en tijd</p><p><strong>{{ [toonDatum(t.datum, true), t.tijd].filter(Boolean).join(' · ') }}</strong></p></div>
            <button class="link" @click="formulier = 'planning'">Wijzigen</button>
          </div>
          <section v-if="t.omschrijving">
            <h2>Omschrijving</h2>
            <p class="omschrijving">{{ t.omschrijving }}</p>
          </section>
          <label class="keuze gedaan"><input type="checkbox" :checked="t.status === 'afgevinkt'" @change="vink"><strong>Gedaan</strong></label>
          <div class="knoppen">
            <button v-if="t.eigen" class="knop tweede" @click="formulier = 'bewerken'">Bewerken</button>
            <button class="knop tweede" @click="formulier = 'kopie'">Kopie maken</button>
            <button v-if="t.eigen" class="knop tweede" @click="formulier = 'verwijderen'">Verwijderen</button>
          </div>
        </div>
        <OnderdelenLijst :onderdelen="t.onderdelen" />
      </div>

      <PlanningFormulier v-if="formulier === 'planning'" :url="`/api/trainingen/${t.id}/planning`" :datum="t.datum" :tijd="t.tijd" @sluit="formulier = undefined" @klaar="verplaatst" />
      <TrainingFormulier v-if="formulier === 'bewerken'" :begin="t" :bewerk-id="t.id" :aantal="t.aantal" @sluit="formulier = undefined" @klaar="ververs" />
      <TrainingFormulier v-if="formulier === 'kopie'" :begin="t" @sluit="formulier = undefined" @klaar="kopieKlaar" />
      <Venster v-if="formulier === 'verwijderen'" titel="Training verwijderen" @sluit="formulier = undefined">
        <div class="stapel">
          <p>Weet je zeker dat je <strong>{{ t.naam }}</strong> van {{ toonDatum(t.datum, true) }} wilt verwijderen? Dit kun je niet terugdraaien.<template v-if="t.aantal > 1"> De andere dagen blijven staan.</template></p>
          <button class="knop" @click="verwijder">Ja, verwijder</button>
          <button class="knop tweede" @click="formulier = undefined">Annuleren</button>
        </div>
      </Venster>
    </template>
  </div>
</template>

<style scoped>
.wanneer { display: flex; justify-content: space-between; align-items: center; gap: 1rem; max-width: 48rem; padding: .7rem .9rem; background: var(--vlak); border-radius: var(--straal); }
section { display: flex; flex-direction: column; gap: .4rem; }
.omschrijving { white-space: pre-line; overflow-wrap: anywhere; }
.gedaan { align-self: start; font-size: 1.1rem; }
.gedaan input { width: 1.5rem; height: 1.5rem; }
.knoppen { display: grid; gap: .6rem; max-width: 20rem; }
/* Op een smal scherm staan de onderdelen boven Gedaan en de knoppen (12b). */
.links { display: contents; }
.gedaan, .delen .knoppen { order: 1; }
@container (min-width: 60rem) { .links { display: flex; flex-direction: column; gap: 1rem; } }
@container (min-width: 60rem) { .delen { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3rem; align-items: start; } }
@media (min-width: 56rem) { .terug { display: none; } }
</style>
