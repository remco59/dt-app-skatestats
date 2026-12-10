<script setup lang="ts">
// Scherm 1b: alles op één scherm, geboortedatum alleen bij Schaatser (K42)
definePageMeta({ layout: 'smal', toegang: 'uitgelogd' })
const { bezig, melding, velden, verstuur } = useFormulier()
const f = reactive({ voornaam: '', achternaam: '', gebruikersnaam: '', email: '', wachtwoord: '', rollen: [] as Rol[], geboortedatum: '' })
const mailadres = useState('mailadres', () => '')

async function maak() {
  if (!await verstuur('/api/auth/registreren', f)) return
  mailadres.value = f.email
  await navigateTo('/bekijk-je-mail')
}
</script>

<template>
  <h1>Account maken</h1>
  <form class="stapel" novalidate @submit.prevent="maak">
    <InvoerVeld v-model="f.voornaam" label="Voornaam" autocomplete="given-name" :fout="velden.voornaam" />
    <InvoerVeld v-model="f.achternaam" label="Achternaam" autocomplete="family-name" :fout="velden.achternaam" />
    <InvoerVeld v-model="f.gebruikersnaam" label="Gebruikersnaam" autocomplete="username" autocapitalize="none" :fout="velden.gebruikersnaam" />
    <InvoerVeld v-model="f.email" label="E-mail" type="email" autocomplete="email" :fout="velden.email" />
    <InvoerVeld v-model="f.wachtwoord" label="Wachtwoord (minimaal 8 tekens)" type="password" autocomplete="new-password" :fout="velden.wachtwoord" />
    <fieldset>
      <legend>Ik ben (één of meer)</legend>
      <label v-for="r in ROLLEN" :key="r" class="keuze"><input v-model="f.rollen" type="checkbox" :value="r">{{ ROLNAAM[r] }}</label>
      <p v-if="velden.rollen" class="fout">{{ velden.rollen }}</p>
    </fieldset>
    <InvoerVeld v-if="f.rollen.includes('schaatser')" v-model="f.geboortedatum" label="Geboortedatum (16 jaar of ouder)" type="date" autocomplete="bday" :fout="velden.geboortedatum" />
    <p v-if="Object.keys(velden).length" class="fout" role="alert">Niet alles is goed ingevuld.</p>
    <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
    <button class="knop" :disabled="bezig">Account maken</button>
  </form>
  <NuxtLink to="/inloggen">Terug naar inloggen</NuxtLink>
</template>
