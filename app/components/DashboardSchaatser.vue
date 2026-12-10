<script setup lang="ts">
// Scherm 2 en D2
const { data, error } = await useFetch('/api/dashboard/schaatser')
if (error.value?.statusCode === 401) await navigateTo('/inloggen')
</script>

<template>
  <p v-if="!data" class="fout" role="alert">Je dashboard kon niet worden geladen. Vernieuw de pagina.</p>
  <div v-else class="stapel">
    <h1>Dashboard</h1>
    <p v-if="!data.gekoppeld" class="melding">Koppel je SSR-profiel om je resultaten te zien. <NuxtLink to="/ssr-profiel">Koppelen</NuxtLink></p>
    <div class="kolommen">
      <section class="doelen">
        <h2>Doel vs beste tijd</h2>
        <table v-if="data.afstanden.length">
          <thead><tr><th scope="col">Afstand</th><th scope="col">Doel</th><th scope="col">Beste</th></tr></thead>
          <tbody>
            <tr v-for="a in data.afstanden" :key="a.afstand">
              <th scope="row">{{ a.afstand }} m</th>
              <td class="tijd zacht">{{ a.doel ? toonTijd(a.doel) : '–' }}</td>
              <td class="tijd">{{ a.beste ? toonTijd(a.beste) : '–' }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="zacht">Nog geen resultaten of doelen.</p>
      </section>
      <section class="trainingen">
        <h2>Mijn open trainingen</h2>
        <ul v-if="data.trainingen.length" class="rijen">
          <li v-for="t in data.trainingen" :key="t.id"><span>{{ t.naam }}</span><span class="zacht">{{ toonDatum(t.datum, true) }}</span></li>
        </ul>
        <p v-else class="zacht">Geen open trainingen.</p>
      </section>
      <section class="resultaten">
        <h2>Laatste resultaten</h2>
        <ul v-if="data.resultaten.length" class="rijen">
          <li v-for="r in data.resultaten" :key="r.id">
            <span>{{ r.afstand }} m <span class="tijd">{{ toonTijd(r.tijd!) }}</span><br><small class="zacht">{{ r.naam }}</small></span>
            <span class="zacht datum">{{ toonDatum(r.datum) }}</span>
          </li>
        </ul>
        <p v-else class="zacht">Nog geen resultaten.</p>
      </section>
      <section class="wedstrijd">
        <h2>Eerstvolgende wedstrijd</h2>
        <div v-if="data.wedstrijd" class="rijen">
          <strong>{{ data.wedstrijd.naam }}</strong>
          <p class="zacht">{{ [toonDatum(data.wedstrijd.datum, true), `${data.wedstrijd.afstand} m`, data.wedstrijd.locatie].filter(Boolean).join(' · ') }}</p>
        </div>
        <p v-else class="zacht">Geen wedstrijd gepland.</p>
      </section>
    </div>
    <BronSsr />
  </div>
</template>

<style scoped>
.melding { padding: .8rem 1rem; border-left: 5px solid var(--accent); background: var(--vlak); }
.kolommen { display: grid; gap: 2rem; }
section { display: flex; flex-direction: column; gap: .6rem; min-width: 0; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: .55rem .25rem; text-align: right; border-bottom: 1px solid var(--lijn); }
th:first-child { text-align: left; }
thead th { font-size: .85rem; font-weight: 500; color: var(--zacht); border-bottom: 2px solid var(--tekst); }
tbody td { font-size: 1.1rem; }
.rijen { list-style: none; margin: 0; padding: 0; }
.rijen li { display: flex; justify-content: space-between; gap: 1rem; padding: .55rem .25rem; border-bottom: 1px solid var(--lijn); }
.resultaten li .tijd { font-size: 1.1rem; margin-left: .5rem; }
.datum { white-space: nowrap; }
@media (max-width: 55.99rem) { .wedstrijd { order: 1; } .doelen { order: 0; } .trainingen { order: 2; } .resultaten { order: 3; } }
@media (min-width: 56rem) { .kolommen { grid-template-columns: 1fr 1fr; gap: 2.5rem 3rem; max-width: 70rem; } }
</style>
