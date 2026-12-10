<script setup lang="ts">
// Scherm 1c
definePageMeta({ layout: 'smal', toegang: 'uitgelogd' })
const { bezig, melding, verstuur } = useFormulier()
const mailadres = useState('mailadres', () => '')
const verstuurd = ref(false)
if (!mailadres.value) await navigateTo('/inloggen')

async function opnieuw() {
  verstuurd.value = await verstuur('/api/auth/mail', { email: mailadres.value, soort: 'verificatie' })
}
</script>

<template>
  <h1>Bekijk je mail</h1>
  <p>We hebben een link gestuurd naar <strong>{{ mailadres }}</strong>. Klik erop om je account te activeren.</p>
  <p v-if="verstuurd" role="status"><strong>Er is een nieuwe link verstuurd.</strong></p>
  <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
  <button class="knop tweede" :disabled="bezig" @click="opnieuw">Stuur opnieuw</button>
  <NuxtLink to="/inloggen">Terug naar inloggen</NuxtLink>
</template>
