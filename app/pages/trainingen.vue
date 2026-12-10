<script setup lang="ts">
// Scherm 12a. Op een groot scherm staat het detail naast de week (K52).
const route = useRoute()
const { user } = useUserSession()
if (user.value?.rol !== 'schaatser') await navigateTo('/')

// De geopende training kan ook naar een andere week springen.
const week = useState('trainingsweek', () => maandagVan(vandaag()))
const { data, refresh } = await useFetch('/api/trainingen', { key: 'trainingen', query: { week } })
const gekozen = computed(() => Number(route.params.id) || 0)
const dagen = computed(() => Array.from({ length: 7 }, (_, i) => {
  const datum = plusDagen(week.value, i)
  return { datum, trainingen: data.value?.filter(t => t.datum === datum) ?? [] }
}))
const dezeWeek = computed(() => week.value === maandagVan(vandaag()))
const formulier = ref(false)
const fout = ref('')

async function vink(t: { id: number, status: string }) {
  fout.value = ''
  try { await $fetch(`/api/trainingen/${t.id}/afvinken`, { method: 'PUT', body: { gedaan: t.status === 'open' } }) }
  catch { fout.value = 'Afvinken is niet gelukt. Probeer het opnieuw.' }
  await Promise.all([refresh(), refreshNuxtData(`training-${t.id}`)])
}
async function klaar(id: number) {
  formulier.value = false
  await refresh()
  await navigateTo(`/trainingen/${id}`)
}
</script>

<template>
  <div class="twee" :class="{ detailOpen: gekozen }">
    <section class="lijst stapel">
      <h1>Trainingen</h1>
      <button class="knop" @click="formulier = true">Nieuwe training</button>
      <div class="week">
        <button aria-label="Vorige week" @click="week = plusDagen(week, -7)">‹</button>
        <p aria-live="polite"><strong>{{ toonDatum(week) }} – {{ toonDatum(plusDagen(week, 6)) }}</strong><button v-if="!dezeWeek" class="link" @click="week = maandagVan(vandaag())">Naar deze week</button></p>
        <button aria-label="Volgende week" @click="week = plusDagen(week, 7)">›</button>
      </div>
      <p v-if="fout || !data" class="fout" role="alert">{{ fout || 'Je trainingen konden niet worden geladen. Vernieuw de pagina.' }}</p>
      <ul>
        <li v-for="d in dagen" :key="d.datum" :class="{ vandaag: d.datum === vandaag() }">
          <span class="dag">{{ toonDag(d.datum) }}</span>
          <div class="inhoud">
            <p v-if="!d.trainingen.length" class="zacht">geen training</p>
            <div v-for="t in d.trainingen" :key="t.id" class="training" :class="{ gekozen: t.id === gekozen }">
              <NuxtLink :to="`/trainingen/${t.id}`">
                <strong>{{ [t.naam, t.tijd].filter(Boolean).join(' · ') }}</strong>
                <small class="zacht">{{ t.eigen ? 'eigen training' : `van ${t.maker}` }}</small>
              </NuxtLink>
              <input type="checkbox" :checked="t.status === 'afgevinkt'" :aria-label="`${t.naam} gedaan`" @change="vink(t)">
            </div>
          </div>
        </li>
      </ul>
    </section>
    <section class="detail">
      <NuxtPage :page-key="route.path" />
    </section>
    <TrainingFormulier v-if="formulier" @sluit="formulier = false" @klaar="klaar" />
  </div>
</template>

<style scoped>
.week { display: flex; justify-content: space-between; align-items: center; text-align: center; min-height: 3rem; }
.week > button { width: 2.75rem; height: 2.75rem; border: 2px solid var(--rand); border-radius: var(--straal); background: none; font-size: 1.3rem; line-height: 1; cursor: pointer; }
.week .link { display: block; margin: 0 auto; font-size: .85rem; }
ul { list-style: none; margin: 0; padding: 0; }
li { display: grid; grid-template-columns: 4rem 1fr; border-bottom: 1px solid var(--lijn); }
.dag { white-space: nowrap; padding: .7rem .4rem; font-weight: 600; }
.vandaag .dag { box-shadow: inset 4px 0 var(--accent); padding-left: .7rem; color: var(--accent-tekst); }
.inhoud > p { padding: .7rem .4rem; }
.training { display: flex; align-items: center; gap: .6rem; padding-right: .6rem; }
.training a { flex: 1; padding: .55rem .4rem; color: var(--tekst); text-decoration: none; font-weight: 400; min-width: 0; }
.training small { display: block; }
.training:hover, .training.gekozen { background: var(--vlak); }
.training.gekozen { box-shadow: inset -4px 0 var(--accent); }
.training input { width: 1.5rem; height: 1.5rem; accent-color: var(--accent); cursor: pointer; }
@media (max-width: 55.99rem) {
  .detailOpen .lijst, .twee:not(.detailOpen) .detail { display: none; }
}
@media (min-width: 56rem) {
  .twee { display: grid; grid-template-columns: minmax(19rem, 24rem) minmax(0, 1fr); gap: 3rem; max-width: 76rem; }
  .detail { position: sticky; top: 2rem; align-self: start; }
}
</style>
