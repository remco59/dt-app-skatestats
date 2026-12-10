<script setup lang="ts">
// Een resultaat van iemand anders, alleen om te lezen.
type Rit = { naam: string, datum: string, afstand: number, locatie: string | null, bron: 'ssr' | 'handmatig', eindtijd: number | null, tussentijden: number[] }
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
        <p class="zacht">{{ [toonDatum(r.datum, true), `${r.afstand} m`, r.locatie, r.bron === 'handmatig' && 'zelf ingevoerd'].filter(Boolean).join(' · ') }}</p>
      </div>
      <p v-if="r.eindtijd" class="tijd groot">{{ toonTijd(r.eindtijd) }}</p>
      <RondeOverzicht v-if="r.eindtijd && r.tussentijden.length" :afstand="r.afstand" :eindtijd="r.eindtijd" :tussentijden="r.tussentijden" />
      <p v-else-if="meetpunten(r.afstand).length > 1" class="zacht">Geen tussentijden ingevuld.</p>
      <BronSsr v-if="r.bron === 'ssr'" />
    </div>
  </Venster>
</template>

<style scoped>
.groot { font-size: 2.4rem; line-height: 1.1; }
</style>
