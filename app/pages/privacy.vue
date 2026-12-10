<script setup lang="ts">
// Scherm 14
const { user } = useUserSession()
if (user.value?.rol !== 'schaatser') await navigateTo('/')
const { data } = await useFetch('/api/privacy')
const f = reactive({ ...data.value?.instellingen ?? Object.fromEntries(ONDERDELEN.map(o => [o, false])) } as Record<ProfielOnderdeel, boolean>)
const { bezig, melding, verstuur } = useFormulier()
const opgeslagen = ref(false)
watch(f, () => { opgeslagen.value = false })
const link = computed(() => data.value && `${useRequestURL().origin}/s/${data.value.slug}`)
const gekopieerd = ref(false)
async function opslaan() {
  if (await verstuur('/api/privacy', { instellingen: f }, 'PUT')) opgeslagen.value = true
}
async function kopieer() {
  try {
    await navigator.clipboard.writeText(link.value!)
    gekopieerd.value = true
  }
  catch { melding.value = 'Kopiëren lukt niet in deze browser. Selecteer de link zelf.' }
}
</script>

<template>
  <div class="stapel privacy">
    <h1>Privacy</h1>
    <p v-if="!data" class="fout" role="alert">Je instellingen konden niet worden geladen. Vernieuw de pagina.</p>
    <form v-else class="stapel" novalidate @submit.prevent="opslaan">
      <fieldset>
        <legend>Wat mag iedereen zien?</legend>
        <label v-for="o in ONDERDELEN" :key="o" class="schakel">
          <span>{{ ONDERDEELNAAM[o] }}<small v-if="o === 'land' && !data.land" class="zacht">Nog onbekend; komt van je SSR-profiel</small></span>
          <input v-model="f[o]" type="checkbox" role="switch">
        </label>
      </fieldset>
      <p>Resultaten zijn altijd openbaar, trainingen nooit.</p>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <p v-if="opgeslagen" role="status"><strong>Opgeslagen.</strong></p>
      <button class="knop" :disabled="bezig">Opslaan</button>
    </form>
    <section v-if="link" class="stapel">
      <h2>Link naar je openbare profiel</h2>
      <p class="adres">{{ link }}</p>
      <div class="knoppen">
        <button class="knop tweede" @click="kopieer">{{ gekopieerd ? 'Gekopieerd' : 'Kopieer' }}</button>
        <NuxtLink :to="`/s/${data!.slug}`" class="knop tweede">Bekijk</NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.privacy { max-width: 30rem; }
fieldset { border: 0; padding: 0; margin: 0; }
legend { font-weight: 700; margin-bottom: .4rem; }
.schakel { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .75rem .25rem; border-bottom: 1px solid var(--lijn); cursor: pointer; }
small { display: block; font-size: .8rem; }
input[role='switch'] { appearance: none; width: 2.8rem; height: 1.6rem; border-radius: 1rem; background: var(--rand); position: relative; cursor: pointer; flex: none; }
input[role='switch']::after { content: ''; position: absolute; top: .2rem; left: .2rem; width: 1.2rem; height: 1.2rem; border-radius: 50%; background: var(--achtergrond); transition: left .15s; }
input[role='switch']:checked { background: var(--accent); }
input[role='switch']:checked::after { left: 1.4rem; }
.adres { overflow-wrap: anywhere; font-weight: 600; }
.knoppen { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; }
</style>
