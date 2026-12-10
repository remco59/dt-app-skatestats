<script setup lang="ts">
// Een resultaat van iemand anders, alleen om te lezen.
type Rit = { naam: string, datum: string, afstand: number, locatie: string | null, bron: 'ssr' | 'handmatig', eindtijd: number | null, tussentijden: number[], schaatser?: string, deelnemers?: { ritId: number, naam: string, slug: string, tijd: number }[] }
const props = defineProps<{ url: string }>()
const emit = defineEmits<{ sluit: [] }>()
const { data: r, status } = useFetch<Rit>(() => props.url, { lazy: true })
</script>

<template>
  <Venster titel="Wedstrijd" @sluit="emit('sluit')">
    <p v-if="status === 'error'" class="fout" role="alert">Deze wedstrijd kon niet worden geladen.</p>
    <div v-else-if="r" class="stapel">
      <div>
        <p><strong>{{ r.naam }}</strong></p>
        <p v-if="r.schaatser">{{ r.schaatser }}</p>
        <p class="zacht">{{ [toonDatum(r.datum, true), `${r.afstand} m`, r.locatie, r.bron === 'handmatig' && 'zelf ingevoerd'].filter(Boolean).join(' · ') }}</p>
      </div>
      <p v-if="r.eindtijd" class="tijd groot">{{ toonTijd(r.eindtijd) }}</p>
      <RondeOverzicht v-if="r.eindtijd && r.tussentijden.length" :afstand="r.afstand" :eindtijd="r.eindtijd" :tussentijden="r.tussentijden" />
      <p v-else-if="meetpunten(r.afstand).length > 1" class="zacht">Geen tussentijden ingevuld.</p>
      <p v-if="r.bron === 'handmatig' && r.tussentijden.length" class="zacht">Tussentijden zijn door de schaatser zelf ingevuld.</p>
      <section v-if="r.deelnemers && r.deelnemers.length > 1" class="stapel">
        <h2>Deelnemers</h2>
        <ol class="deelnemers">
          <li v-for="(d, i) in r.deelnemers" :key="d.ritId"><span class="plek">{{ i + 1 }}</span><NuxtLink :to="`/s/${d.slug}`" @click="emit('sluit')">{{ d.naam }}</NuxtLink><span class="tijd">{{ toonTijd(d.tijd) }}</span></li>
        </ol>
        <p class="zacht">Alleen deelnemers met een SkateStats-account, dus geen volledige uitslag.</p>
      </section>
      <BronSsr v-if="r.bron === 'ssr'" />
    </div>
  </Venster>
</template>

<style scoped>
.deelnemers { list-style: none; margin: 0; padding: 0; }
.deelnemers li { display: grid; grid-template-columns: 1.6rem 1fr auto; gap: .6rem; padding: .5rem .25rem; border-bottom: 1px solid var(--lijn); }
.plek { color: var(--zacht); }
.groot { font-size: 2.4rem; line-height: 1.1; }
</style>
