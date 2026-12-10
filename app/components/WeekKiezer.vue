<script setup lang="ts">
const week = defineModel<string>({ required: true })
const deze = computed(() => maandagVan(vandaag()))
</script>

<template>
  <div class="week">
    <button aria-label="Vorige week" @click="week = plusDagen(week, -7)">‹</button>
    <p aria-live="polite"><strong>{{ toonDatum(week) }} – {{ toonDatum(plusDagen(week, 6)) }}</strong><button v-if="week !== deze" class="link" @click="week = deze">Naar deze week</button></p>
    <button aria-label="Volgende week" @click="week = plusDagen(week, 7)">›</button>
  </div>
</template>

<style scoped>
.week { display: flex; justify-content: space-between; align-items: center; text-align: center; min-height: 3rem; }
.week > button { width: 2.75rem; height: 2.75rem; border: 2px solid var(--rand); border-radius: var(--straal); background: none; font-size: 1.3rem; line-height: 1; cursor: pointer; }
.week .link { display: block; margin: 0 auto; font-size: .85rem; }
</style>
