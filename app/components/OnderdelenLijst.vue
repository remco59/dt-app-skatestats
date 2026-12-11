<script setup lang="ts">
defineProps<{ onderdelen: Onderdeel[] }>()
</script>

<template>
  <section v-if="onderdelen.length">
    <h2>Onderdelen</h2>
    <ol>
      <li v-for="(o, i) in onderdelen" :key="i"><strong>{{ i + 1 }} {{ o.naam }}</strong><span class="zacht">{{ toonOnderdeel(o) }}</span></li>
    </ol>
  </section>
</template>

<style scoped>
section { display: flex; flex-direction: column; gap: .4rem; }
ol { list-style: none; margin: 0; padding: 0; max-width: 48rem; }
li { display: grid; padding: .5rem .25rem; border-bottom: 1px solid var(--lijn); }
</style>
