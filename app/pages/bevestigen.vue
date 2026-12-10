<script setup lang="ts">
// Scherm 1d, of 1g als de link niet meer werkt
definePageMeta({ layout: 'smal', toegang: 'iedereen' })
const { fout, melding, verstuur } = useFormulier()
const route = useRoute()
const stand = ref<'bezig' | 'gelukt' | 'verlopen' | 'fout'>('bezig')
onMounted(async () => {
  if (await verstuur('/api/auth/bevestigen', { token: route.query.token })) stand.value = 'gelukt'
  else stand.value = [400, 410].includes(fout.value?.statusCode ?? 0) ? 'verlopen' : 'fout'
})
</script>

<template>
  <p v-if="stand === 'bezig'">Even geduld…</p>
  <template v-else-if="stand === 'gelukt'">
    <h1>Je e-mailadres is bevestigd</h1>
    <p>Je kunt nu inloggen.</p>
    <NuxtLink to="/inloggen" class="knop">Inloggen</NuxtLink>
  </template>
  <p v-else-if="stand === 'fout'" class="fout" role="alert">{{ melding }}</p>
  <LinkVerlopen v-else soort="verificatie" />
</template>
