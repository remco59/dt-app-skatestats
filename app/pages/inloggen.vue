<script setup lang="ts">
// Scherm 1
definePageMeta({ layout: 'smal', toegang: 'uitgelogd' })
const { fetch: ververs } = useUserSession()
const { bezig, melding, velden, fout, antwoord, verstuur } = useFormulier()
const f = reactive({ email: '', wachtwoord: '' })
const mailadres = useState('mailadres', () => '')

async function inloggen() {
  if (await verstuur('/api/auth/inloggen', f)) {
    await ververs()
    const uitnodiging = localStorage.getItem('uitnodiging')
    if (uitnodiging) return navigateTo(`/uitnodiging/${encodeURIComponent(uitnodiging)}`)
    const { ssrKoppelen } = antwoord.value as { ssrKoppelen: boolean }
    await navigateTo(ssrKoppelen && !localStorage.getItem('ssr-later') ? '/?koppelen=1' : '/')
  }
  else if (fout.value?.data?.data?.nietBevestigd) {
    mailadres.value = f.email
    await navigateTo('/bekijk-je-mail')
  }
}
</script>

<template>
  <h1>Inloggen</h1>
  <form class="stapel" novalidate @submit.prevent="inloggen">
    <InvoerVeld v-model="f.email" label="E-mail" type="email" autocomplete="username" :fout="velden.email" />
    <InvoerVeld v-model="f.wachtwoord" label="Wachtwoord" type="password" autocomplete="current-password" :fout="velden.wachtwoord" />
    <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
    <button class="knop" :disabled="bezig">Inloggen</button>
    <NuxtLink to="/account-maken" class="knop tweede">Account maken</NuxtLink>
  </form>
  <NuxtLink to="/wachtwoord-vergeten">Wachtwoord vergeten?</NuxtLink>
  <NuxtLink to="/zoeken">Zoek een schaatser</NuxtLink>
</template>
