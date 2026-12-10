<script setup lang="ts">
// Schermen 4 en 4b
import { renderSVG } from 'uqr'

const { data, refresh } = await useFetch('/api/trainer/uitnodigingen')
const { bezig, melding, antwoord, verstuur } = useFormulier()
const link = ref('')
// De QR-code wordt hier gemaakt; de link gaat dus niet naar een andere dienst. Altijd zwart op wit, anders scant hij niet goed.
const qr = computed(() => link.value && `data:image/svg+xml,${encodeURIComponent(renderSVG(link.value))}`)
const gekopieerd = ref(false)
const tab = ref<'open' | 'eerder'>('open')
const lijst = computed(() => data.value?.filter(u => (u.status === 'open') === (tab.value === 'open')) ?? [])
const STATUS = { open: 'Open · geldig tot', gebruikt: 'Gebruikt ·', geweigerd: 'Geweigerd ·', ingetrokken: 'Ingetrokken ·', verlopen: 'Verlopen ·' }

async function maak() {
  if (!await verstuur('/api/trainer/uitnodigingen')) return
  link.value = (antwoord.value as { link: string }).link
  gekopieerd.value = false
  tab.value = 'open'
  await refresh()
}
async function kopieer() {
  try {
    await navigator.clipboard.writeText(link.value)
    gekopieerd.value = true
  }
  catch { melding.value = 'Kopiëren lukt niet in deze browser. Selecteer de link zelf.' }
}
async function trekIn(id: number) {
  try { await $fetch(`/api/trainer/uitnodigingen/${id}`, { method: 'DELETE' }) }
  catch { melding.value = 'Intrekken is niet gelukt. Misschien is de uitnodiging net gebruikt.' }
  link.value = '' // de link hierboven kan de ingetrokken uitnodiging zijn
  await refresh()
}
</script>

<template>
  <div class="stapel uitnodigen">
    <h1>Schaatser uitnodigen</h1>
    <button class="knop" :disabled="bezig" @click="maak">{{ link ? 'Nieuwe link maken' : 'Link maken' }}</button>
    <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
    <div v-if="link" class="link-blok stapel">
      <img :src="qr" alt="QR-code van de uitnodigingslink" width="220" height="220">
      <p class="adres">{{ link }}</p>
      <button class="knop tweede" @click="kopieer">{{ gekopieerd ? 'Gekopieerd' : 'Kopieer' }}</button>
      <p class="zacht">Eenmalig, 7 dagen geldig. Kopieer de link nu: hij is later niet meer te zien.</p>
    </div>
    <h2>Verstuurde uitnodigingen</h2>
    <Tabs v-model="tab" naam="Uitnodigingen" :opties="[['open', 'Open'], ['eerder', 'Eerder']]" />
    <p v-if="!data" class="fout" role="alert">Je uitnodigingen konden niet worden geladen.</p>
    <p v-else-if="!lijst.length" class="zacht">{{ tab === 'open' ? 'Geen open uitnodigingen.' : 'Geen eerdere uitnodigingen.' }}</p>
    <ul>
      <li v-for="u in lijst" :key="u.id">
        <span>Verstuurd {{ toonDatum(u.verstuurd) }}<small class="zacht">{{ STATUS[u.status] }} {{ toonDatum(u.datum) }}</small></span>
        <button v-if="u.status === 'open'" class="link" @click="trekIn(u.id)">Intrekken</button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.uitnodigen { max-width: 30rem; }
.link-blok { padding: 1.25rem; background: var(--vlak); border-radius: var(--straal); align-items: center; }
img { background: #fff; border-radius: var(--straal); padding: .5rem; }
.adres { overflow-wrap: anywhere; text-align: center; font-weight: 600; }
ul { list-style: none; margin: 0; padding: 0; }
li { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .65rem .25rem; border-bottom: 1px solid var(--lijn); }
small { display: block; }
</style>
