<script setup lang="ts">
// Scherm 16
const { user, fetch: ververs } = useUserSession()
const { bezig, melding, velden, verstuur } = useFormulier()
const beschikbaar = computed(() => ROLLEN.filter(r => !user.value?.rollen.includes(r)))
const rol = ref<Rol>()
const geboortedatum = ref('')
async function voegToe() {
  if (!await verstuur('/api/rollen', { rol: rol.value, geboortedatum: geboortedatum.value })) return
  await ververs()
  await navigateTo('/')
}
</script>

<template>
  <form class="stapel formulier" novalidate @submit.prevent="voegToe">
    <h1>Rol toevoegen</h1>
    <p v-if="!beschikbaar.length">Je hebt alle rollen al.</p>
    <template v-else>
      <fieldset>
        <legend>Welke rol wil je erbij?</legend>
        <label v-for="r in beschikbaar" :key="r" class="keuze"><input v-model="rol" type="radio" name="rol" :value="r">{{ ROLNAAM[r] }}</label>
        <p v-if="velden.rol" class="fout">{{ velden.rol }}</p>
      </fieldset>
      <InvoerVeld v-if="rol === 'schaatser'" v-model="geboortedatum" label="Geboortedatum (16 jaar of ouder)" type="date" :fout="velden.geboortedatum" />
      <p class="zacht">Let op: een rol kun je later niet meer weghalen.</p>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig">Toevoegen</button>
    </template>
  </form>
</template>

<style scoped>
.formulier { max-width: 26rem; }
</style>
