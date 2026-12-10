<script setup lang="ts">
// Scherm 1f, of 1g als de link niet meer werkt
definePageMeta({ layout: 'smal', toegang: 'iedereen' })
const { bezig, melding, velden, fout, verstuur } = useFormulier()
const { fetch: ververs } = useUserSession()
const route = useRoute()
const f = reactive({ wachtwoord: '', herhaal: '' })
const ongelijk = ref(false)
const stand = ref<'invullen' | 'gelukt' | 'verlopen'>(route.query.token ? 'invullen' : 'verlopen')

async function opslaan() {
  ongelijk.value = f.wachtwoord !== f.herhaal
  if (ongelijk.value) return
  if (await verstuur('/api/auth/nieuw-wachtwoord', { token: route.query.token, wachtwoord: f.wachtwoord })) {
    await ververs()
    stand.value = 'gelukt'
  }
  else if (fout.value?.statusCode === 410) stand.value = 'verlopen'
}
</script>

<template>
  <template v-if="stand === 'invullen'">
    <h1>Nieuw wachtwoord</h1>
    <form class="stapel" novalidate @submit.prevent="opslaan">
      <InvoerVeld v-model="f.wachtwoord" label="Nieuw wachtwoord (minimaal 8 tekens)" type="password" autocomplete="new-password" :fout="velden.wachtwoord" />
      <InvoerVeld v-model="f.herhaal" label="Herhaal wachtwoord" type="password" autocomplete="new-password" :fout="ongelijk ? 'De wachtwoorden zijn niet gelijk.' : undefined" />
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig">Opslaan</button>
    </form>
  </template>
  <template v-else-if="stand === 'gelukt'">
    <h1>Je wachtwoord is opgeslagen</h1>
    <NuxtLink to="/inloggen" class="knop">Inloggen</NuxtLink>
  </template>
  <LinkVerlopen v-else soort="herstel" />
</template>
