<script setup lang="ts">
// Scherm 5e
const route = useRoute()
const week = useState('trainerweek', () => maandagVan(vandaag()))
const { data } = await useFetch('/api/trainer/trainingen', { key: 'trainertrainingen', query: { week } })
const gekozen = computed(() => Number(route.params.id) || 0)
const dagen = computed(() => Array.from({ length: 7 }, (_, i) => {
  const datum = plusDagen(week.value, i)
  return { datum, trainingen: data.value?.week.filter(t => t.datum === datum) ?? [] }
}))
</script>

<template>
  <div class="twee" :class="{ detailOpen: gekozen }">
    <section class="lijst stapel">
      <h1>Trainingen</h1>
      <NuxtLink to="/trainer/nieuwe-training" class="knop">Nieuwe training</NuxtLink>
      <WeekKiezer v-model="week" />
      <p v-if="!data" class="fout" role="alert">Je trainingen konden niet worden geladen. Vernieuw de pagina.</p>
      <ul>
        <li v-for="d in dagen" :key="d.datum" :class="{ vandaag: d.datum === vandaag() }">
          <span class="dag">{{ toonDag(d.datum) }}</span>
          <div class="inhoud">
            <p v-if="!d.trainingen.length" class="zacht">geen training</p>
            <NuxtLink v-for="t in d.trainingen" :key="t.trainingId" :to="`/trainer/trainingen/${t.trainingId}`" :class="{ gekozen: t.trainingId === gekozen }">
              <span><strong>{{ t.naam }}</strong><small class="zacht">{{ t.namen.join(', ') }}</small></span>
              <span class="telling">{{ t.gedaan }} van {{ t.namen.length }}</span>
            </NuxtLink>
          </div>
        </li>
      </ul>
      <p class="zacht">Rechts: hoeveel schaatsers hebben afgevinkt.</p>
      <template v-if="data?.zonderSchaatser.length">
        <h2>Zonder schaatser</h2>
        <ul class="los">
          <li v-for="t in data.zonderSchaatser" :key="t.trainingId"><NuxtLink :to="`/trainer/trainingen/${t.trainingId}`" :class="{ gekozen: t.trainingId === gekozen }">{{ t.naam }}</NuxtLink></li>
        </ul>
      </template>
    </section>
    <section class="detail">
      <NuxtPage :page-key="route.path" />
    </section>
  </div>
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; }
li { display: grid; grid-template-columns: 4rem 1fr; border-bottom: 1px solid var(--lijn); }
.los li { grid-template-columns: 1fr; }
.dag { white-space: nowrap; padding: .7rem .4rem; font-weight: 600; }
.vandaag .dag { box-shadow: inset 4px 0 var(--accent); padding-left: .7rem; color: var(--accent-tekst); }
.inhoud > p { padding: .7rem .4rem; }
li a { display: flex; justify-content: space-between; align-items: center; gap: .8rem; padding: .55rem .6rem .55rem .4rem; color: var(--tekst); text-decoration: none; font-weight: 400; }
li a:hover, li a.gekozen { background: var(--vlak); }
li a.gekozen { box-shadow: inset -4px 0 var(--accent); }
small { display: block; }
.telling { white-space: nowrap; }
@media (max-width: 55.99rem) {
  .detailOpen .lijst, .twee:not(.detailOpen) .detail { display: none; }
}
@media (min-width: 56rem) {
  .twee { display: grid; grid-template-columns: minmax(21rem, 28rem) minmax(0, 1fr); gap: 3rem; }
  .detail { position: sticky; top: 2rem; align-self: start; container-type: inline-size; }
}
</style>
