<script setup lang="ts">
// Scherm 5c: de trainer bekijkt een training van een schaatser, kan hem verplaatsen of kopiëren.
import type { InternalApi } from 'nitropack'

const props = defineProps<{ id: number }>()
const emit = defineEmits<{ sluit: [], klaar: [] }>()
const url = `/api/trainer/toewijzingen/${props.id}`
const { data: t, status } = useFetch<InternalApi['/api/trainer/toewijzingen/:id']['get']>(url, { lazy: true })
const { bezig, melding, velden, verstuur } = useFormulier()
const f = reactive({ datum: '', tijd: '' })
watch(t, (x) => { if (x) Object.assign(f, { datum: x.datum, tijd: x.tijd ?? '' }) }, { immediate: true })
const kopie = ref(false)
async function opslaan() {
  if (await verstuur(url, f, 'PUT')) emit('klaar')
}
</script>

<template>
  <TrainingFormulier v-if="kopie && t" trainer :begin="t" @sluit="emit('sluit')" @klaar="n => navigateTo(`/trainer/trainingen/${n}`)" />
  <Venster v-else titel="Training" @sluit="kopie || emit('sluit')">
    <p v-if="status === 'error'" class="fout" role="alert">Deze training kon niet worden geladen.</p>
    <form v-else-if="t" class="stapel" novalidate @submit.prevent="opslaan">
      <div>
        <p><strong>{{ t.naam }}</strong></p>
        <p class="zacht">{{ t.eigen ? 'eigen training' : `van ${t.maker}` }}</p>
      </div>
      <p v-if="t.omschrijving" class="omschrijving">{{ t.omschrijving }}</p>
      <OnderdelenLijst :onderdelen="t.onderdelen" />
      <div class="naast">
        <InvoerVeld v-model="f.datum" label="Datum" type="date" :fout="velden.datum" />
        <InvoerVeld v-model="f.tijd" label="Tijd (optioneel)" type="time" :fout="velden.tijd" />
      </div>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig">Opslaan</button>
      <NuxtLink v-if="t.eigen" :to="`/trainer/trainingen/${t.trainingId}`" class="knop tweede">Naar de training</NuxtLink>
      <button v-else type="button" class="knop tweede" @click="kopie = true">Kopie maken</button>
    </form>
  </Venster>
</template>

<style scoped>
.naast { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; align-items: start; }
.omschrijving { white-space: pre-line; overflow-wrap: anywhere; }
</style>
