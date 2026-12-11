<script setup lang="ts">
// Scherm 5a
import type { InternalApi } from 'nitropack'

const id = Number(useRoute().params.id)
const url = `/api/trainer/trainingen/${id}`
const { data: t, refresh } = await useFetch<InternalApi['/api/trainer/trainingen/:id']['get']>(url, { key: `trainertraining-${id}` })
const formulier = ref<'bewerken' | 'kopie' | 'toewijzen'>()
type Toewijzing = { id: number, naam: string, datum: string, tijd: string | null }
const plan = ref<Toewijzing>()
const weg = ref<Toewijzing>()
const fout = ref('')
const { bezig, melding, velden, verstuur } = useFormulier()

async function ververs() {
  formulier.value = plan.value = weg.value = undefined
  await Promise.all([refresh(), refreshNuxtData('trainertrainingen')])
}
async function wijsToe(p: object) {
  if (await verstuur(`${url}/toewijzen`, { ...p })) await ververs()
}
async function verwijder() {
  fout.value = ''
  const laatste = t.value!.toewijzingen.length === 1
  try { await $fetch(`/api/trainer/toewijzingen/${weg.value!.id}`, { method: 'DELETE' }) }
  catch { weg.value = undefined; fout.value = 'Verwijderen is niet gelukt.'; return }
  await refreshNuxtData('trainertrainingen')
  if (laatste) return navigateTo('/trainer/trainingen')
  await ververs()
}
async function kopieKlaar(nieuw: number) {
  await refreshNuxtData('trainertrainingen')
  await navigateTo(`/trainer/trainingen/${nieuw}`)
}
</script>

<template>
  <div class="stapel">
    <NuxtLink to="/trainer/trainingen" class="terug">‹ Trainingen</NuxtLink>
    <p v-if="!t">Deze training bestaat niet.</p>
    <template v-else>
      <h1>{{ t.naam }}</h1>
      <p v-if="t.omschrijving" class="omschrijving">{{ t.omschrijving }}</p>
      <p v-if="fout" class="fout" role="alert">{{ fout }}</p>
      <div class="stapel delen">
        <OnderdelenLijst :onderdelen="t.onderdelen" />
      <section>
        <h2>Toegewezen schaatsers</h2>
        <p v-if="!t.toewijzingen.length" class="zacht">Deze training is niet (meer) aan een schaatser toegewezen.</p>
        <ul>
          <li v-for="x in t.toewijzingen" :key="x.id">
            <div><p><strong>{{ x.naam }}</strong></p><p class="zacht">{{ [toonDatum(x.datum, true), x.tijd].filter(Boolean).join(' · ') }}</p></div>
            <div class="rechts">
              <span :class="{ klaar: x.status === 'afgevinkt' }">{{ x.status }}</span>
              <p><button class="link" :aria-label="`Wijzigen, ${x.naam}`" @click="plan = x">Wijzigen</button> <button class="link" :aria-label="`Verwijderen, ${x.naam}`" @click="weg = x">Verwijderen</button></p>
            </div>
          </li>
        </ul>
      </section>
      </div>
      <div class="knoppen">
        <button class="knop tweede" @click="formulier = 'toewijzen'">Toewijzen</button>
        <button class="knop tweede" @click="formulier = 'bewerken'">Bewerken</button>
        <button class="knop tweede" @click="formulier = 'kopie'">Kopie maken</button>
      </div>

      <PlanningFormulier v-if="plan" :url="`/api/trainer/toewijzingen/${plan.id}`" :datum="plan.datum" :tijd="plan.tijd" @sluit="plan = undefined" @klaar="ververs" />
      <TrainingFormulier v-if="formulier === 'bewerken'" trainer :begin="t" :bewerk-id="t.id" :aantal="t.toewijzingen.length" @sluit="formulier = undefined" @klaar="ververs" />
      <TrainingFormulier v-if="formulier === 'kopie'" trainer :begin="t" @sluit="formulier = undefined" @klaar="kopieKlaar" />
      <Venster v-if="formulier === 'toewijzen'" titel="Toewijzen" @sluit="formulier = undefined">
        <ToewijsFormulier :bezig="bezig" :melding="melding" :velden="velden" @toewijzen="wijsToe" />
      </Venster>
      <Venster v-if="weg" titel="Training verwijderen" @sluit="weg = undefined">
        <div class="stapel">
          <p>Weet je zeker dat je deze training van <strong>{{ weg.naam }}</strong> op {{ toonDatum(weg.datum, true) }} wilt verwijderen? Dit kun je niet terugdraaien.</p>
          <button class="knop" @click="verwijder">Ja, verwijder</button>
          <button class="knop tweede" @click="weg = undefined">Annuleren</button>
        </div>
      </Venster>
    </template>
  </div>
</template>

<style scoped>
.omschrijving { white-space: pre-line; overflow-wrap: anywhere; }
section { display: flex; flex-direction: column; gap: .4rem; max-width: 48rem; }
ul { list-style: none; margin: 0; padding: 0; }
li { display: flex; justify-content: space-between; gap: 1rem; padding: .6rem .25rem; border-bottom: 1px solid var(--lijn); }
.rechts { text-align: right; }
.rechts p { display: flex; gap: .8rem; justify-content: flex-end; font-size: .9rem; white-space: nowrap; }
.klaar { color: var(--accent-tekst); font-weight: 700; }
.knoppen { display: grid; gap: .6rem; max-width: 20rem; }
@container (min-width: 60rem) { .delen { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3rem; align-items: start; } }
@media (min-width: 56rem) { .terug { display: none; } }
</style>
