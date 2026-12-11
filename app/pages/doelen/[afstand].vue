<script setup lang="ts">
// Scherm 11b; zonder doel toont het alleen de beste en realistische tijd (S3).
const route = useRoute()
const { data, refresh } = await useFetch('/api/doelen', { key: 'doelen' })
const r = computed(() => data.value?.find(x => x.afstand === Number(route.params.afstand)))
const doel = computed(() => r.value?.doelen[0])
const eerder = computed(() => r.value?.doelen.slice(1) ?? [])
const verschil = computed(() => r.value && doel.value && r.value.beste !== null ? r.value.beste - doel.value.tijd : null)
const voorbij = computed(() => !!doel.value && doel.value.einddatum < vandaag())
const formulier = ref(false)

async function klaar() {
  formulier.value = false
  await refresh()
}
</script>

<template>
  <div class="stapel">
    <NuxtLink to="/doelen" class="terug">‹ Doelen</NuxtLink>
    <p v-if="!r">Deze afstand bestaat niet.</p>
    <template v-else>
      <div>
        <h1>{{ r.afstand }} m</h1>
        <p v-if="doel" class="zacht">{{ voorbij ? 'Was tot' : 'Tot' }} {{ toonDatum(doel.einddatum) }}</p>
        <p v-else class="zacht">Nog geen doel</p>
      </div>
      <div class="stapel delen">
        <div class="stapel">
        <dl>
          <div v-if="doel"><dt>Doel</dt><dd class="tijd">{{ toonTijd(doel.tijd) }}</dd></div>
          <div><dt>Beste tijd</dt><dd :class="{ tijd: r.beste !== null }">{{ r.beste === null ? 'Nog geen resultaat' : toonTijd(r.beste) }}</dd></div>
          <div v-if="verschil !== null"><dt>Verschil</dt><dd class="tijd">{{ toonVerschil(verschil) }}<small v-if="verschil <= 0" class="gehaald">gehaald</small></dd></div>
          <div><dt>Realistisch</dt><dd :class="{ tijd: r.realistisch !== null }">{{ r.realistisch !== null ? toonTijd(r.realistisch) : r.verbetering === null ? 'Te weinig gegevens' : 'Niet te berekenen' }}</dd></div>
        </dl>
        <p class="zacht">
          <template v-if="r.realistisch !== null">Realistisch is een eigen, niet gevalideerde schatting. De app rekent tot {{ doel && !voorbij ? 'je einddatum' : 'het einde van dit seizoen' }}.</template>
          <template v-else-if="r.verbetering === null">Minder dan 2 seizoenen aan resultaten, dus geen realistische tijd.</template>
        </p>
        <p v-if="voorbij">De einddatum is voorbij. Stel een nieuw doel.</p>
        <button class="knop smal" :class="{ tweede: doel && !voorbij }" @click="formulier = true">{{ doel ? 'Doel wijzigen' : 'Doel stellen' }}</button>
        </div>
        <section v-if="eerder.length">
          <h2>Eerdere doelen</h2>
          <ul>
            <li v-for="d in eerder" :key="d.id"><span class="tijd">{{ toonTijd(d.tijd) }}</span><span class="zacht">gesteld {{ toonDatum(d.gesteld) }}</span></li>
          </ul>
        </section>
      </div>
      <DoelFormulier v-if="formulier" :rijen="data!" :afstand="r.afstand" @sluit="formulier = false" @klaar="klaar" />
    </template>
  </div>
</template>

<style scoped>
.smal { max-width: 20rem; }
dl { margin: 0; max-width: 48rem; }
dl div, li { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; padding: .7rem .25rem; border-bottom: 1px solid var(--lijn); }
dd { margin: 0; text-align: right; }
dd.tijd { font-size: 1.25rem; }
.gehaald { margin-left: .5rem; font-size: .85rem; color: var(--accent-tekst); }
section { margin-top: .5rem; max-width: 48rem; }
ul { list-style: none; margin: 0; padding: 0; }
@container (min-width: 60rem) { .delen { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3rem; align-items: start; } }
@media (min-width: 56rem) { .terug { display: none; } }
</style>
