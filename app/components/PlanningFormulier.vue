<script setup lang="ts">
const props = defineProps<{ id: number, datum: string, tijd: string | null }>()
const emit = defineEmits<{ sluit: [], klaar: [] }>()
const { bezig, melding, velden, verstuur } = useFormulier()
const f = reactive({ datum: props.datum, tijd: props.tijd ?? '' })
async function opslaan() {
  if (await verstuur(`/api/trainingen/${props.id}/planning`, f, 'PUT')) emit('klaar')
}
</script>

<template>
  <Venster titel="Datum en tijd" @sluit="emit('sluit')">
    <form class="stapel" novalidate @submit.prevent="opslaan">
      <InvoerVeld v-model="f.datum" label="Datum" type="date" :fout="velden.datum" />
      <InvoerVeld v-model="f.tijd" label="Tijd (optioneel)" type="time" :fout="velden.tijd" />
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig">Opslaan</button>
    </form>
  </Venster>
</template>
