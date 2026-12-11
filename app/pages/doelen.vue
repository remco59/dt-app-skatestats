<script setup lang="ts">
// Scherm 11a. Op een groot scherm staat het detail naast de lijst (K52).
const route = useRoute()
const { user } = useUserSession()
if (user.value?.rol !== 'schaatser') await navigateTo('/')

const { data, refresh } = await useFetch('/api/doelen', { key: 'doelen' })
const gekozen = computed(() => Number(route.params.afstand) || 0)
const metDoel = computed(() => data.value?.filter(r => r.doelen.length) ?? [])
const zonderDoel = computed(() => data.value?.filter(r => !r.doelen.length && r.beste !== null) ?? [])
const formulier = ref(false)

async function klaar(afstand: number) {
  formulier.value = false
  await refresh()
  await navigateTo(`/doelen/${afstand}`)
}
</script>

<template>
  <div class="twee" :class="{ detailOpen: gekozen }">
    <section class="lijst stapel">
      <h1>Doelen</h1>
      <p v-if="!data" class="fout" role="alert">Je doelen konden niet worden geladen. Vernieuw de pagina.</p>
      <template v-else>
        <button class="knop" @click="formulier = true">Nieuw doel</button>
        <template v-if="metDoel.length">
          <ul>
            <li v-for="r in metDoel" :key="r.afstand">
              <NuxtLink :to="`/doelen/${r.afstand}`" :class="{ gekozen: r.afstand === gekozen }">
                <strong>{{ r.afstand }} m</strong>
                <span class="tijd">{{ toonTijd(r.doelen[0]!.tijd) }}</span>
                <span class="rechts">{{ r.beste === null ? '–' : toonVerschil(r.beste - r.doelen[0]!.tijd) }}<small v-if="r.beste !== null && r.beste <= r.doelen[0]!.tijd" class="gehaald">gehaald</small></span>
              </NuxtLink>
            </li>
          </ul>
          <p class="zacht">Getal rechts: verschil met je beste tijd.</p>
        </template>
        <p v-else class="zacht">Je hebt nog geen doelen.</p>
        <template v-if="zonderDoel.length">
          <h2>Nog geen doel</h2>
          <ul>
            <li v-for="r in zonderDoel" :key="r.afstand">
              <NuxtLink :to="`/doelen/${r.afstand}`" :class="{ gekozen: r.afstand === gekozen }">
                <strong>{{ r.afstand }} m</strong>
                <span class="rechts zacht">{{ r.realistisch ? `realistisch ${toonTijd(r.realistisch)}` : 'te weinig gegevens' }}</span>
              </NuxtLink>
            </li>
          </ul>
        </template>
      </template>
    </section>
    <section class="detail">
      <NuxtPage :page-key="route.path" />
    </section>
    <DoelFormulier v-if="formulier && data" :rijen="data" @sluit="formulier = false" @klaar="klaar" />
  </div>
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; }
li a { display: grid; grid-template-columns: 5rem 1fr auto; align-items: center; gap: .6rem; padding: .75rem .6rem; border-bottom: 1px solid var(--lijn); color: var(--tekst); text-decoration: none; font-weight: 400; }
li a:hover, li a.gekozen { background: var(--vlak); }
li a.gekozen { box-shadow: inset 4px 0 var(--accent); }
.rechts { grid-column: 3; text-align: right; font-variant-numeric: tabular-nums; }
.gehaald { display: block; color: var(--accent-tekst); font-weight: 700; }
@media (max-width: 55.99rem) {
  .detailOpen .lijst, .twee:not(.detailOpen) .detail { display: none; }
}
@media (min-width: 56rem) {
  .twee { display: grid; grid-template-columns: minmax(21rem, 28rem) minmax(0, 1fr); gap: 3rem; }
  .detail { position: sticky; top: 2rem; align-self: start; container-type: inline-size; }
}
</style>
