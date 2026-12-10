<script setup lang="ts" generic="T extends string">
defineProps<{ naam: string, opties: [T, string][] }>()
const keuze = defineModel<T>({ required: true })
</script>

<template>
  <div class="tabs" role="group" :aria-label="naam">
    <button v-for="[waarde, tekst] in opties" :key="waarde" type="button" :aria-pressed="keuze === waarde" @click="keuze = waarde">{{ tekst }}</button>
  </div>
</template>

<style scoped>
.tabs { display: flex; border: 2px solid var(--rand); border-radius: var(--straal); overflow: hidden; }
.tabs button { flex: 1; padding: .5rem; border: 0; background: none; cursor: pointer; }
.tabs button[aria-pressed='true'] { background: var(--tekst); color: var(--achtergrond); font-weight: 700; }
.tabs button:focus-visible { outline-offset: -4px; }
</style>
