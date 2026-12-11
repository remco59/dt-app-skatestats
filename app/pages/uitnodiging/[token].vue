<script setup lang="ts">
// Schermen 10a (niet ingelogd), 10b (ingelogd) en 10c (werkt niet)
definePageMeta({ layout: 'smal', toegang: 'iedereen' })
useHead({ meta: [{ name: 'referrer', content: 'no-referrer' }] }) // de link is geheim
const token = String(useRoute().params.token)
const { loggedIn, user, fetch: ververs } = useUserSession()
const { data } = await useFetch('/api/uitnodiging/bekijk', { method: 'POST', body: { token }, key: 'uitnodiging' })
const { bezig, melding, antwoord, verstuur } = useFormulier()
const status = ref<string>(data.value?.status ?? 'onbekend')

const WAAROM: Record<string, string> = {
  verlopen: 'De link is verlopen. Vraag je trainer om een nieuwe.',
  gebruikt: 'De link is al gebruikt. Vraag je trainer om een nieuwe.',
  ingetrokken: 'De trainer heeft de uitnodiging ingetrokken.',
  geweigerd: 'De uitnodiging is geweigerd. Vraag je trainer om een nieuwe als dat niet de bedoeling was.',
  onbekend: 'We kennen deze link niet. Controleer of je hem helemaal hebt overgenomen.',
  zelf: 'Dit is je eigen uitnodiging. Stuur de link naar een schaatser.',
  alGekoppeld: 'Je bent al gekoppeld aan deze trainer.',
}
// Onthouden tot na het inloggen of registreren; ingelogd is dat niet meer nodig.
onMounted(() => {
  if (status.value === 'open' && !loggedIn.value) localStorage.setItem('uitnodiging', token)
  else localStorage.removeItem('uitnodiging')
})

async function reageer(accepteren: boolean) {
  if (!await verstuur('/api/uitnodiging/antwoord', { token, accepteren })) return
  const { uitkomst } = antwoord.value as { uitkomst: string }
  if (uitkomst !== 'ok') { status.value = uitkomst; return }
  if (!accepteren) return navigateTo('/')
  if (user.value?.rol !== 'schaatser') {
    await $fetch('/api/rol', { method: 'PUT', body: { rol: 'schaatser' } }).catch(() => {})
    await ververs()
  }
  await navigateTo('/instellingen/trainers')
}
</script>

<template>
  <div v-if="status !== 'open'" class="stapel">
    <h1>{{ ['zelf', 'alGekoppeld'].includes(status) ? 'Uitnodiging' : 'Deze uitnodiging werkt niet meer' }}</h1>
    <p>{{ WAAROM[status] ?? WAAROM.onbekend }}</p>
    <NuxtLink to="/" class="knop">{{ loggedIn ? 'Naar dashboard' : 'Naar inloggen' }}</NuxtLink>
  </div>
  <div v-else class="stapel">
    <h1>{{ data!.trainer }} nodigt je uit als schaatser</h1>
    <div>
      <p>Je trainer ziet dan:</p>
      <ul><li>je resultaten</li><li>je doelen</li><li>je trainingen</li></ul>
    </div>
    <template v-if="!loggedIn">
      <NuxtLink to="/inloggen" class="knop">Inloggen</NuxtLink>
      <NuxtLink to="/account-maken" class="knop tweede">Account maken</NuxtLink>
    </template>
    <template v-else-if="!user?.rollen.includes('schaatser')">
      <p>Alleen een schaatser kan deze uitnodiging accepteren. Voeg eerst de rol Schaatser toe en open de link daarna opnieuw.</p>
      <NuxtLink to="/rol-toevoegen" class="knop">Rol toevoegen</NuxtLink>
    </template>
    <template v-else>
      <p>Je kunt de koppeling later altijd beëindigen.</p>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig" @click="reageer(true)">Accepteren</button>
      <button class="knop tweede" :disabled="bezig" @click="reageer(false)">Weigeren</button>
    </template>
    <p class="zacht">Geldig tot {{ toonDatum(data!.geldigTot!) }}</p>
  </div>
</template>

<style scoped>
ul { margin: .3rem 0 0; padding-left: 1.4rem; }
</style>
