<script setup lang="ts">
// Scherm 17a, ook voor de supporter
definePageMeta({ toegang: 'iedereen' })
useHead({ title: 'Zoek een schaatser · SkateStats' })
type Gevonden = { id: number, naam: string, slug: string, laatste: { afstand: number, tijd: number | null } | null }[]
// De laatste zoekopdracht blijft staan als je terugkomt van een profiel.
const tekst = useState('zoektekst', () => '')
const gevonden = useState<Gevonden | undefined>('gevonden', () => undefined)
const { bezig, melding, velden, antwoord, verstuur } = useFormulier()
async function zoek() {
  if (await verstuur('/api/zoeken', { tekst: tekst.value })) gevonden.value = antwoord.value as Gevonden
}
</script>

<template>
  <div class="stapel zoeken">
    <h1>Zoek een schaatser</h1>
    <form class="rij" role="search" novalidate @submit.prevent="zoek">
      <InvoerVeld v-model="tekst" label="Naam" type="search" :fout="velden.tekst" />
      <button class="knop" :disabled="bezig">Zoeken</button>
    </form>
    <p v-if="melding && !velden.tekst" class="fout" role="alert">{{ melding }}</p>
    <p v-if="gevonden && !gevonden.length" role="status">Niemand gevonden met deze naam.</p>
    <SchaatserLijst v-else-if="gevonden" :schaatsers="gevonden" />
  </div>
</template>

<style scoped>
.zoeken > form { max-width: 34rem; }
.rij { display: grid; grid-template-columns: 1fr auto; gap: .6rem; align-items: end; }
.rij .knop { width: auto; padding-inline: 1.2rem; }
</style>
