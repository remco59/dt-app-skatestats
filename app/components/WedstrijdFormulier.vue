<script setup lang="ts">
// Schermen 13c (inplannen) en 13d (resultaat invoeren)
const props = defineProps<{ status: 'gepland' | 'gereden' }>()
const emit = defineEmits<{ sluit: [], klaar: [id: number] }>()
const { bezig, melding, velden, antwoord, verstuur } = useFormulier()
const f = reactive({ naam: '', afstand: '' as number | '', datum: vandaag(), locatie: '', eindtijd: '' })
const id = useId()
const gereden = computed(() => props.status === 'gereden')

async function opslaan() {
  if (await verstuur('/api/ritten', { ...f, status: props.status })) emit('klaar', (antwoord.value as { id: number }).id)
}
</script>

<template>
  <Venster :titel="gereden ? 'Resultaat invoeren' : 'Wedstrijd inplannen'" @sluit="emit('sluit')">
    <form class="stapel" novalidate @submit.prevent="opslaan">
      <InvoerVeld v-model="f.naam" label="Naam" :fout="velden.naam" />
      <div class="veld">
        <label :for="id">Afstand</label>
        <select :id="id" v-model="f.afstand" :aria-invalid="!!velden.afstand">
          <option value="" disabled>Kies een afstand</option>
          <option v-for="a in AFSTANDEN" :key="a" :value="a">{{ a }} m</option>
        </select>
        <p v-if="velden.afstand" class="fout">{{ velden.afstand }}</p>
      </div>
      <InvoerVeld v-model="f.datum" label="Datum" type="date" :fout="velden.datum" />
      <InvoerVeld v-model="f.locatie" label="Locatie (optioneel)" :fout="velden.locatie" />
      <InvoerVeld v-if="gereden" v-model="f.eindtijd" label="Eindtijd" placeholder="1:18.40" autocomplete="off" :fout="velden.eindtijd" />
      <p class="zacht">{{ gereden ? 'Dit resultaat telt mee en is openbaar.' : 'Je resultaat komt er vanzelf bij als je hebt gereden.' }}</p>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig">Opslaan</button>
    </form>
  </Venster>
</template>

<style scoped>
.veld { display: flex; flex-direction: column; gap: .3rem; }
label { font-weight: 600; font-size: .9rem; }
select { font: inherit; color: inherit; padding: .7rem .8rem; border: 2px solid var(--rand); border-radius: var(--straal); background: var(--achtergrond); }
select[aria-invalid='true'] { border-color: var(--fout); }
</style>
