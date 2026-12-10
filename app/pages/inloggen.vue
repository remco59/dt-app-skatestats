<script setup lang="ts">
// Scherm 1
definePageMeta({ layout: 'smal', toegang: 'uitgelogd' })
const { fetch: ververs } = useUserSession()
const { bezig, melding, velden, fout, verstuur } = useFormulier()
const f = reactive({ gebruikersnaam: '', wachtwoord: '' })
const mailadres = useState('mailadres', () => '')

async function inloggen() {
  if (await verstuur('/api/auth/inloggen', f)) {
    await ververs()
    await navigateTo('/')
  }
  else if (fout.value?.data?.data?.nietBevestigd) {
    mailadres.value = fout.value.data.data.email ?? ''
    await navigateTo('/bekijk-je-mail')
  }
}
</script>

<template>
  <h1>Inloggen</h1>
  <form class="stapel" novalidate @submit.prevent="inloggen">
    <InvoerVeld v-model="f.gebruikersnaam" label="Gebruikersnaam" autocomplete="username" autocapitalize="none" :fout="velden.gebruikersnaam" />
    <InvoerVeld v-model="f.wachtwoord" label="Wachtwoord" type="password" autocomplete="current-password" :fout="velden.wachtwoord" />
    <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
    <button class="knop" :disabled="bezig">Inloggen</button>
    <NuxtLink to="/account-maken" class="knop tweede">Account maken</NuxtLink>
  </form>
  <NuxtLink to="/wachtwoord-vergeten">Wachtwoord vergeten?</NuxtLink>
</template>
