<script setup lang="ts">
// Schermen 6b en 15b
const props = defineProps<{ koppelingId: number, naam: string, kijker: 'trainer' | 'schaatser' }>()
const emit = defineEmits<{ sluit: [], klaar: [] }>()
const { bezig, melding, verstuur } = useFormulier()
async function beeindig() {
  if (await verstuur(`/api/koppelingen/${props.koppelingId}/beeindig`)) emit('klaar')
}
</script>

<template>
  <Venster titel="Koppeling beëindigen" @sluit="emit('sluit')">
    <div class="stapel">
      <p>Weet je zeker dat je de koppeling met <strong>{{ naam }}</strong> wilt beëindigen?</p>
      <p v-if="kijker === 'trainer'">Je ziet daarna geen gegevens meer van {{ naam }}. De schaatser houdt alle eigen gegevens en ingeplande trainingen.</p>
      <p v-else>{{ naam }} ziet daarna geen gegevens meer van jou. Jij houdt je gegevens en ingeplande trainingen.</p>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig" @click="beeindig">Ja, beëindig</button>
      <button class="knop tweede" @click="emit('sluit')">Annuleren</button>
    </div>
  </Venster>
</template>
