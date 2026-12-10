<script setup lang="ts">
// Scherm 1e
definePageMeta({ layout: 'smal', toegang: 'uitgelogd' })
const { bezig, melding, velden, verstuur } = useFormulier()
const email = ref('')
const verstuurd = ref(false)
async function stuur() {
  verstuurd.value = await verstuur('/api/auth/mail', { email: email.value, soort: 'herstel' })
}
</script>

<template>
  <h1>Wachtwoord vergeten</h1>
  <p v-if="verstuurd" role="status"><strong>Als dit adres bij ons bekend is, krijg je een link.</strong> Die is een uur geldig.</p>
  <form v-else class="stapel" novalidate @submit.prevent="stuur">
    <p>Vul je e-mailadres in. Als het bij ons bekend is, krijg je een link.</p>
    <InvoerVeld v-model="email" label="E-mail" type="email" autocomplete="email" :fout="velden.email" />
    <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
    <button class="knop" :disabled="bezig">Stuur link</button>
  </form>
  <NuxtLink to="/inloggen">Terug naar inloggen</NuxtLink>
</template>
