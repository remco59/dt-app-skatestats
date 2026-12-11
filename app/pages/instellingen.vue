<script setup lang="ts">
// Mijn trainers, privacy en SSR-profiel op één plek (K64)
const { user } = useUserSession()
if (user.value?.rol !== 'schaatser') await navigateTo('/')
</script>

<template>
  <div class="stapel">
    <h1>Instellingen</h1>
    <nav class="tabs" aria-label="Instellingen">
      <NuxtLink to="/instellingen/trainers">Mijn trainers</NuxtLink>
      <NuxtLink to="/instellingen/privacy">Privacy</NuxtLink>
      <NuxtLink to="/instellingen/ssr">SSR-profiel</NuxtLink>
    </nav>
    <NuxtPage />
  </div>
</template>

<style scoped>
.tabs { display: flex; max-width: 34rem; border: 2px solid var(--rand); border-radius: var(--straal); overflow: hidden; }
.tabs a { flex: 1; padding: .5rem; color: var(--tekst); font-weight: 400; text-align: center; text-decoration: none; }
.tabs a.router-link-active { background: var(--tekst); color: var(--achtergrond); font-weight: 700; }
.tabs a:focus-visible { outline-offset: -4px; }
</style>
