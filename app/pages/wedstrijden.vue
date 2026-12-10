<script setup lang="ts">
// Schermen 13a en 13b. Op een groot scherm staat het detail naast de lijst (K52).
const route = useRoute()
const { user } = useUserSession()
if (user.value?.rol !== 'schaatser') await navigateTo('/')

const { data, refresh } = await useFetch('/api/ritten', { key: 'ritten' })
const gekozen = computed(() => Number(route.params.id) || 0)
const tab = ref<'gepland' | 'gereden'>('gepland')
// Open je een wedstrijd via een link, dan hoort de lijst daarbij te passen.
watch([gekozen, data], () => {
  if (data.value?.gereden.some(r => r.id === gekozen.value)) tab.value = 'gereden'
  else if (data.value?.gepland.some(r => r.id === gekozen.value)) tab.value = 'gepland'
}, { immediate: true })

const aantal = ref(30)
const lijst = computed(() => data.value?.[tab.value] ?? [])
const formulier = ref<'gepland' | 'gereden'>()

async function klaar(id: number) {
  formulier.value = undefined
  await refresh()
  await navigateTo(`/wedstrijden/${id}`)
}
</script>

<template>
  <div class="twee" :class="{ detailOpen: gekozen }">
    <section class="lijst stapel">
      <h1>Wedstrijden</h1>
      <div class="knoppen">
        <button class="knop" @click="formulier = 'gepland'">Inplannen</button>
        <button class="knop tweede" @click="formulier = 'gereden'">Resultaat invoeren</button>
      </div>
      <div class="tabs">
        <button :aria-pressed="tab === 'gepland'" @click="tab = 'gepland'">Gepland</button>
        <button :aria-pressed="tab === 'gereden'" @click="tab = 'gereden'">Gereden</button>
      </div>
      <p v-if="!data" class="fout" role="alert">Je wedstrijden konden niet worden geladen. Vernieuw de pagina.</p>
      <p v-else-if="!lijst.length" class="zacht">{{ tab === 'gepland' ? 'Je hebt geen wedstrijden gepland.' : 'Je hebt nog geen resultaten.' }}</p>
      <ul v-else>
        <li v-for="r in lijst.slice(0, aantal)" :key="r.id">
          <NuxtLink :to="`/wedstrijden/${r.id}`" :class="{ gekozen: r.id === gekozen }">
            <span class="links">
              <strong>{{ toonDatum(r.datum, tab === 'gepland') }} · {{ r.afstand }} m</strong>
              <small class="zacht">{{ [r.naam, r.locatie, tab === 'gereden' && r.bron === 'handmatig' && 'zelf ingevoerd'].filter(Boolean).join(' · ') }}</small>
              <small v-if="r.vraag" class="vraag">Is dit jouw wedstrijd?</small>
            </span>
            <span v-if="r.eindtijd" class="tijd">{{ toonTijd(r.eindtijd) }}</span>
          </NuxtLink>
        </li>
      </ul>
      <button v-if="lijst.length > aantal" class="knop tweede" @click="aantal += 30">Meer tonen</button>
      <BronSsr v-if="tab === 'gereden'" />
    </section>
    <section class="detail">
      <NuxtPage />
    </section>
    <WedstrijdFormulier v-if="formulier" :status="formulier" @sluit="formulier = undefined" @klaar="klaar" />
  </div>
</template>

<style scoped>
.knoppen { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; }
.knoppen .knop { padding: .65rem .4rem; }
.tabs { display: flex; border: 2px solid var(--rand); border-radius: var(--straal); overflow: hidden; }
.tabs button { flex: 1; padding: .5rem; border: 0; background: none; cursor: pointer; }
.tabs button[aria-pressed='true'] { background: var(--tekst); color: var(--achtergrond); font-weight: 700; }
.tabs button:focus-visible { outline-offset: -4px; }
ul { list-style: none; margin: 0; padding: 0; }
li a { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .65rem .6rem; border-bottom: 1px solid var(--lijn); color: var(--tekst); text-decoration: none; font-weight: 400; }
li a:hover, li a.gekozen { background: var(--vlak); }
li a.gekozen { box-shadow: inset 4px 0 var(--accent); }
.links { display: grid; min-width: 0; }
.vraag { color: var(--accent-tekst); font-weight: 700; }
@media (max-width: 55.99rem) {
  .detailOpen .lijst, .twee:not(.detailOpen) .detail { display: none; }
}
@media (min-width: 56rem) {
  .twee { display: grid; grid-template-columns: minmax(19rem, 24rem) minmax(0, 1fr); gap: 3rem; max-width: 76rem; }
  .detail { position: sticky; top: 2rem; align-self: start; }
}
</style>
