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
// Ritten met dezelfde naam en datum horen bij elkaar.
const groepen = computed(() => {
  const uit = new Map<string, { sleutel: string, naam: string, datum: string, locatie: string | null, ritten: typeof lijst.value }>()
  for (const r of lijst.value.slice(0, aantal.value)) {
    const sleutel = `${r.datum} ${r.naam}`
    const g = uit.get(sleutel) ?? { sleutel, naam: r.naam, datum: r.datum, locatie: null, ritten: [] }
    g.locatie ??= r.locatie
    g.ritten.push(r)
    uit.set(sleutel, g)
  }
  return [...uit.values()]
})
// Alleen gereden ritten hebben een PR, SB en verschil.
const metRecord = (r: object) => r as { pr?: boolean, sb?: boolean, verschil?: number | null }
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
      <div v-else class="groepen" :class="tab">
        <section v-for="g in groepen" :key="g.sleutel" class="groep">
          <div class="kop">
            <div>
              <h2>{{ g.naam }}</h2>
              <p class="zacht">{{ [toonDatum(g.datum, true), g.locatie].filter(Boolean).join(' · ') }}</p>
            </div>
            <span v-if="tab === 'gereden'" class="zacht koptekst">Verschil</span>
          </div>
          <ul>
            <li v-for="r in g.ritten" :key="r.id">
              <NuxtLink :to="`/wedstrijden/${r.id}`" :class="{ gekozen: r.id === gekozen }">
                <span>
                  <strong>{{ r.afstand }} m</strong>
                  <small v-if="tab === 'gereden' && r.bron === 'handmatig'" class="zacht">zelf ingevoerd</small>
                  <small v-if="r.vraag" class="vraag">Is dit jouw wedstrijd?</small>
                </span>
                <template v-if="r.eindtijd">
                  <span class="uitslag"><span v-if="metRecord(r).sb && !metRecord(r).pr" class="badge sb"><abbr title="Snelste van het seizoen">SB</abbr></span><span class="tijd">{{ toonTijd(r.eindtijd) }}</span></span>
                  <span class="verschil">
                    <span v-if="metRecord(r).pr" class="badge pr"><abbr title="Persoonlijk record">PR</abbr></span>
                    <span v-else-if="metRecord(r).verschil != null" :class="{ langzamer: metRecord(r).verschil! > 0 }">{{ toonVerschil(metRecord(r).verschil!) }}</span>
                  </span>
                </template>
              </NuxtLink>
            </li>
          </ul>
        </section>
      </div>
      <p v-if="tab === 'gereden' && lijst.length" class="zacht">Verschil: met je PR van dat moment.</p>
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
li a { display: grid; grid-template-columns: minmax(0, 1fr) auto 4.5rem; align-items: center; gap: .75rem; padding: .55rem .6rem; border-bottom: 1px solid var(--lijn); color: var(--tekst); text-decoration: none; font-weight: 400; }
li a:hover, li a.gekozen { background: var(--vlak); }
li a.gekozen { box-shadow: inset 4px 0 var(--accent); }
.groepen { display: grid; gap: 1.5rem 2.5rem; align-items: start; }
.kop { display: flex; justify-content: space-between; align-items: end; gap: 1rem; padding: 0 .6rem .4rem; border-bottom: 2px solid var(--tekst); }
.kop h2 { font-size: 1rem; }
.kop p, .koptekst { font-size: .85rem; }
li small { display: block; }
.uitslag { display: flex; align-items: center; gap: .5rem; }
.verschil { text-align: right; font-variant-numeric: tabular-nums; }
abbr { text-decoration: none; }
.vraag { color: var(--accent-tekst); font-weight: 700; }
@media (max-width: 55.99rem) {
  .detailOpen .lijst, .twee:not(.detailOpen) .detail { display: none; }
}
@media (min-width: 56rem) {
  .twee { display: grid; grid-template-columns: minmax(21rem, 28rem) minmax(0, 1fr); gap: 3rem; }
  .detail { position: sticky; top: 2rem; align-self: start; container-type: inline-size; }
}
</style>
