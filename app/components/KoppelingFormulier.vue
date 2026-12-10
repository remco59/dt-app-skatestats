<script setup lang="ts">
// Scherm 13g
type Kort = { id: number, naam: string, datum: string, afstand: number, locatie: string | null }
const props = defineProps<{ rit: Kort & { eindtijd: number | null, gekoppeld: boolean, passend: Kort[] } }>()
const emit = defineEmits<{ sluit: [], klaar: [id: number] }>()
const { bezig, melding, antwoord, verstuur } = useFormulier()
const keuze = ref<number | 'geen'>(props.rit.gekoppeld ? props.rit.id : 'geen')

async function opslaan() {
  if (keuze.value === props.rit.id) return emit('sluit') // niets veranderd
  if (await verstuur(`/api/ritten/${props.rit.id}/koppeling`, { geplandId: keuze.value === 'geen' ? null : keuze.value }, 'PUT'))
    emit('klaar', (antwoord.value as { id: number }).id)
}
</script>

<template>
  <Venster titel="Koppeling aanpassen" @sluit="emit('sluit')">
    <form class="stapel" @submit.prevent="opslaan">
      <p><strong>{{ rit.afstand }} m · {{ toonTijd(rit.eindtijd!) }} · {{ toonDatum(rit.datum) }}</strong></p>
      <p v-if="!rit.gekoppeld && !rit.passend.length">Er is geen geplande wedstrijd op deze dag en afstand. Het resultaat blijft los staan.</p>
      <template v-else>
        <fieldset>
          <legend>Bij welke geplande wedstrijd hoort dit resultaat?</legend>
          <label v-if="rit.gekoppeld" class="keuze"><input v-model="keuze" type="radio" name="keuze" :value="rit.id">{{ rit.naam }} (nu)</label>
          <label v-for="p in rit.passend" :key="p.id" class="keuze"><input v-model="keuze" type="radio" name="keuze" :value="p.id">{{ [p.naam, p.locatie].filter(Boolean).join(' · ') }}</label>
          <label class="keuze"><input v-model="keuze" type="radio" name="keuze" value="geen">Geen van deze: bewaar als los resultaat</label>
        </fieldset>
        <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
        <button class="knop" :disabled="bezig">Opslaan</button>
      </template>
    </form>
  </Venster>
</template>
