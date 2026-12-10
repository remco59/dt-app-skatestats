<script setup lang="ts">
// Scherm 1g
const props = defineProps<{ soort: 'verificatie' | 'herstel' }>()
const { bezig, melding, velden, verstuur } = useFormulier()
const email = ref('')
const verstuurd = ref(false)
async function stuur() {
  verstuurd.value = await verstuur('/api/auth/mail', { email: email.value, soort: props.soort })
}
</script>

<template>
  <h1>Deze link werkt niet meer</h1>
  <p>De link is verlopen of al gebruikt. Vraag een nieuwe aan.</p>
  <p v-if="verstuurd" role="status"><strong>Als dit adres bij ons bekend is, krijg je een nieuwe link.</strong></p>
  <form v-else class="stapel" novalidate @submit.prevent="stuur">
    <InvoerVeld v-model="email" label="E-mail" type="email" autocomplete="email" :fout="velden.email" />
    <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
    <button class="knop" :disabled="bezig">Stuur nieuwe link</button>
  </form>
  <NuxtLink to="/inloggen">Terug naar inloggen</NuxtLink>
</template>
