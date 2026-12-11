<script setup lang="ts">
// Schermen 8a en 8b
const { data } = await useFetch('/api/favorieten', { key: 'favorieten' })
const tab = ref<'schaatsers' | 'wedstrijden'>('schaatsers')
const rit = ref<{ id: number, schaatserId: number }>()
</script>

<template>
  <div class="stapel supporter">
    <h1>Mijn favorieten</h1>
    <NuxtLink to="/zoeken" class="knop tweede">Schaatser zoeken</NuxtLink>
    <p v-if="!data" class="fout" role="alert">Je favorieten konden niet worden geladen. Vernieuw de pagina.</p>
    <p v-else-if="!data.schaatsers.length" class="zacht">Je hebt nog geen favorieten. Zoek een schaatser en kies Favoriet maken.</p>
    <template v-else>
      <Tabs v-model="tab" naam="Weergave" :opties="[['schaatsers', 'Schaatsers'], ['wedstrijden', 'Wedstrijden']]" />
      <SchaatserLijst v-if="tab === 'schaatsers'" :schaatsers="data.schaatsers" />
      <template v-else>
        <p v-if="!data.resultaten.length" class="zacht">Nog geen resultaten.</p>
        <ul>
          <li v-for="r in data.resultaten" :key="r.id">
            <button class="rij" @click="rit = r">
              <span><strong>{{ r.schaatser }}</strong><small class="zacht">{{ r.naam }}</small></span>
              <span class="rechts">{{ r.afstand }} m · <span class="tijd">{{ toonTijd(r.tijd!) }}</span><small class="zacht">{{ toonDatum(r.datum) }} ›</small></span>
            </button>
          </li>
        </ul>
      </template>
    </template>
    <RitVenster v-if="rit" :url="`/api/profiel/${rit.schaatserId}/ritten/${rit.id}`" @sluit="rit = undefined" />
  </div>
</template>

<style scoped>
.supporter > .knop, .supporter > .tabs { max-width: 34rem; }
ul { list-style: none; margin: 0; padding: 0; max-width: 48rem; }
li { border-bottom: 1px solid var(--lijn); }
.rij { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 1rem; padding: .65rem .25rem; border: 0; background: none; text-align: left; cursor: pointer; }
.rij:hover { background: var(--vlak); }
.rechts { text-align: right; white-space: nowrap; }
small { display: block; }
</style>
