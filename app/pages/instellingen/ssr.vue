<script setup lang="ts">
const { data: profiel, refresh } = await useFetch('/api/ssr/profiel', { key: 'ssr-profiel' })
const open = ref(false)
async function sluit() {
  open.value = false
  await refresh()
}
</script>

<template>
  <div class="stapel smal">
    <h2>SSR-profiel</h2>
    <p v-if="!profiel" class="fout" role="alert">Je SSR-profiel kon niet worden geladen. Vernieuw de pagina.</p>
    <template v-else-if="profiel.ssrSkaterId">
      <p>Je profiel is gekoppeld. De app haalt elk uur nieuwe resultaten op.</p>
      <a :href="`https://speedskatingresults.com/index.php?p=17&s=${profiel.ssrSkaterId}`" target="_blank" rel="noopener">Bekijk je profiel op SpeedskatingResults.com</a>
      <button class="knop tweede" @click="open = true">Ander profiel kiezen</button>
    </template>
    <template v-else>
      <p>Koppel je profiel van SpeedskatingResults.com om je resultaten te zien.</p>
      <button class="knop" @click="open = true">Koppelen</button>
    </template>
    <SsrVenster v-if="open" @sluit="sluit" />
  </div>
</template>

<style scoped>
.smal { max-width: 32rem; }
</style>
