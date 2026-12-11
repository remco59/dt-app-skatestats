<script setup lang="ts">
// Schermen 3 en 6, en D1: op een groot scherm staan lijst en schaatser naast elkaar (K52).
const props = defineProps<{ gekozen?: number, open?: 'training' | 'wedstrijd' }>()
const { data, refresh } = await useFetch('/api/trainer/schaatsers', { key: 'schaatsers' })
const filter = ref<'alle' | 'wedstrijd'>('alle')
const lijst = computed(() => data.value?.filter(s => filter.value === 'alle' || s.wedstrijdVolgendeWeek) ?? [])
const id = useId()
const terug = () => navigateTo('/')
// Net beëindigd of verwijderd: de lijst opnieuw ophalen
const wissel = async () => { await refresh() }
async function wedstrijdKlaar() {
  await refresh()
  if (props.gekozen) return
  await navigateTo('/')
}
</script>

<template>
  <div class="twee" :class="{ detailOpen: gekozen }">
    <section class="lijst stapel">
      <h1>Dashboard</h1>
      <div class="knoppen">
        <NuxtLink to="/trainer/nieuwe-wedstrijd" class="knop">Nieuwe wedstrijd</NuxtLink>
        <NuxtLink to="/trainer/nieuwe-training" class="knop">Nieuwe training</NuxtLink>
      </div>
      <h2>Mijn schaatsers</h2>
      <p v-if="!data" class="fout" role="alert">Je schaatsers konden niet worden geladen. Vernieuw de pagina.</p>
      <template v-else-if="!data.length">
        <p class="zacht">Je hebt nog geen schaatsers.</p>
        <NuxtLink to="/trainer/uitnodigen" class="knop tweede">Schaatser uitnodigen</NuxtLink>
      </template>
      <template v-else>
        <div class="filter">
          <label :for="id">Filter</label>
          <select :id="id" v-model="filter">
            <option value="alle">Alle schaatsers</option>
            <option value="wedstrijd">Wedstrijd volgende week</option>
          </select>
        </div>
        <p v-if="!lijst.length" class="zacht">Geen schaatsers met een wedstrijd volgende week.</p>
        <ul>
          <li v-for="s in lijst" :key="s.id">
            <NuxtLink :to="`/trainer/schaatsers/${s.id}`" :class="{ gekozen: s.id === gekozen }">
              <span><strong>{{ s.naam }}</strong><small class="zacht">{{ s.laatste ? `Laatst: ${s.laatste.afstand} m · ${toonTijd(s.laatste.tijd!)}` : 'Nog geen resultaten' }}</small></span>
              <span class="open">{{ s.open }} open</span>
            </NuxtLink>
          </li>
        </ul>
      </template>
    </section>
    <section class="detail">
      <SchaatserDetail v-if="gekozen" :id="gekozen" :key="gekozen" @wissel="wissel" />
      <p v-else class="zacht">Kies een schaatser uit de lijst.</p>
    </section>
    <TrainingFormulier v-if="open === 'training'" trainer @sluit="terug" @klaar="t => navigateTo(`/trainer/trainingen/${t}`)" />
    <WedstrijdFormulier v-if="open === 'wedstrijd' && data" status="gepland" :schaatsers="data" @sluit="terug" @klaar="wedstrijdKlaar" />
  </div>
</template>

<style scoped>
.detail { container-type: inline-size; }
.knoppen { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; }
.knoppen .knop { padding: .65rem .4rem; }
.filter { display: flex; align-items: center; gap: .8rem; }
.filter label { font-weight: 600; font-size: .9rem; }
select { flex: 1; font: inherit; color: inherit; padding: .5rem .7rem; border: 2px solid var(--rand); border-radius: var(--straal); background: var(--achtergrond); }
ul { list-style: none; margin: 0; padding: 0; }
li a { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .7rem .6rem; border-bottom: 1px solid var(--lijn); color: var(--tekst); text-decoration: none; font-weight: 400; }
li a:hover, li a.gekozen { background: var(--vlak); }
li a.gekozen { box-shadow: inset 4px 0 var(--accent); }
small { display: block; }
.open { white-space: nowrap; }
@media (max-width: 55.99rem) {
  .detailOpen .lijst, .twee:not(.detailOpen) .detail { display: none; }
}
@media (min-width: 56rem) {
  .twee { display: grid; grid-template-columns: minmax(21rem, 28rem) minmax(0, 1fr); gap: 3rem; }
}
</style>
