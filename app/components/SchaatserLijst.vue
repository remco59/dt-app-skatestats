<script setup lang="ts">
// Lijst van schaatsers met hun laatste resultaat (8a, 17a)
defineProps<{ schaatsers: { id: number, naam: string, slug: string, laatste: { afstand: number, tijd: number | null } | null }[] }>()
</script>

<template>
  <ul>
    <li v-for="s in schaatsers" :key="s.id">
      <NuxtLink :to="`/s/${s.slug}`">
        <span><strong>{{ s.naam }}</strong><small class="zacht">{{ s.laatste?.tijd ? `Laatst: ${s.laatste.afstand} m · ${toonTijd(s.laatste.tijd)}` : 'Nog geen resultaten' }}</small></span>
        <span aria-hidden="true">›</span>
      </NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; max-width: 48rem; }
a { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .7rem .5rem; border-bottom: 1px solid var(--lijn); color: var(--tekst); text-decoration: none; font-weight: 400; }
a:hover { background: var(--vlak); }
small { display: block; }
</style>
