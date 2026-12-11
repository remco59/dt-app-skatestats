<script setup lang="ts">
// Schermen 17b en 17c: het openbare profiel, voor gasten en supporters
definePageMeta({ toegang: 'iedereen' })
const route = useRoute()
const id = idUitSlug(String(route.params.slug))
const { data: p, refresh } = await useFetch(`/api/profiel/${id ?? 0}`, { key: `profiel-${id}` })
if (p.value && route.params.slug !== p.value.slug) await navigateTo(`/s/${p.value.slug}`, { replace: true })
useHead({ title: () => `${p.value?.naam ?? 'Schaatser'} · SkateStats` })
const ritId = ref<number>()
const aantal = ref(10)
const fout = ref('')
const metDoel = computed(() => p.value?.toont.doel && p.value.afstanden.some(a => a.doel))
const metRealistisch = computed(() => p.value?.toont.realistisch && p.value.afstanden.some(a => a.realistisch))
const regel = computed(() => [p.value?.land, p.value?.geboortedatum && `geboren ${toonDatum(p.value.geboortedatum)}`].filter(Boolean).join(' · '))

async function favoriet() {
  fout.value = ''
  try {
    if (p.value!.favoriet) await $fetch(`/api/favorieten/${p.value!.id}`, { method: 'DELETE' })
    else await $fetch('/api/favorieten', { method: 'POST', body: { schaatserId: p.value!.id } })
    await Promise.all([refresh(), refreshNuxtData('favorieten')])
  }
  catch { fout.value = 'Dat is niet gelukt. Probeer het opnieuw.' }
}
</script>

<template>
  <div class="stapel profiel">
    <p v-if="!p">Deze schaatser bestaat niet. <NuxtLink to="/zoeken">Zoek een schaatser</NuxtLink></p>
    <template v-else>
      <div class="kop">
        <div>
          <h1>{{ p.naam }}</h1>
          <p v-if="regel">{{ regel }}</p>
          <p v-if="p.trainers.length">Trainer: {{ p.trainers.join(', ') }}</p>
        </div>
        <button v-if="p.favoriet !== null" class="knop tweede ster" :aria-pressed="p.favoriet" @click="favoriet">{{ p.favoriet ? '★ Favoriet' : '☆ Favoriet maken' }}</button>
      </div>
      <p v-if="fout" class="fout" role="alert">{{ fout }}</p>
      <div class="delen">
        <section>
          <h2>Per afstand</h2>
          <table v-if="p.afstanden.length">
            <thead><tr><th scope="col">Afstand</th><th scope="col">Beste</th><th v-if="metDoel" scope="col">Doel</th><th v-if="metRealistisch" scope="col">Realistisch</th></tr></thead>
            <tbody>
              <tr v-for="a in p.afstanden" :key="a.afstand">
                <th scope="row">{{ a.afstand }} m</th>
                <td class="tijd">{{ a.beste ? toonTijd(a.beste) : '–' }}</td>
                <td v-if="metDoel" class="tijd zacht">{{ a.doel ? toonTijd(a.doel) : '–' }}</td>
                <td v-if="metRealistisch" class="tijd zacht">{{ a.realistisch ? toonTijd(a.realistisch) : '–' }}</td>
              </tr>
            </tbody>
          </table>
          <p v-else class="zacht">Nog geen resultaten.</p>
        </section>
        <section v-if="p.resultaten.length">
          <h2>Laatste resultaten</h2>
          <ul>
            <li v-for="r in p.resultaten.slice(0, aantal)" :key="r.id"><button class="rij" @click="ritId = r.id"><span>{{ r.afstand }} m · <span class="tijd">{{ toonTijd(r.tijd!) }}</span></span><span class="zacht">{{ toonDatum(r.datum) }} ›</span></button></li>
          </ul>
          <button v-if="p.resultaten.length > aantal" class="link" @click="aantal += 20">Meer tonen</button>
          <BronSsr v-if="p.resultaten.some(r => r.bron === 'ssr')" />
        </section>
      </div>
      <RitVenster v-if="ritId" :url="`/api/profiel/${p.id}/ritten/${ritId}`" @sluit="ritId = undefined" />
    </template>
  </div>
</template>

<style scoped>
.profiel { max-width: 110rem; }
.delen { display: grid; gap: 1.5rem; }
@media (min-width: 72rem) { .delen { grid-template-columns: 1fr 1fr; gap: 3rem; align-items: start; } }
.kop { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: start; gap: 1rem; }
.ster { width: auto; padding: .5rem .9rem; }
.ster[aria-pressed='true'] { border-color: var(--accent); color: var(--accent-tekst); }
section { display: flex; flex-direction: column; gap: .5rem; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: .5rem .25rem; text-align: right; border-bottom: 1px solid var(--lijn); }
th:first-child { text-align: left; }
thead th { font-size: .85rem; font-weight: 500; color: var(--zacht); border-bottom: 2px solid var(--tekst); }
ul { list-style: none; margin: 0; padding: 0; }
li { border-bottom: 1px solid var(--lijn); }
.rij { display: flex; width: 100%; justify-content: space-between; gap: 1rem; padding: .6rem .25rem; border: 0; background: none; text-align: left; cursor: pointer; }
.rij:hover { background: var(--vlak); }
button.link { align-self: start; }
</style>
