<script setup lang="ts">
import { CalendarPlus, CircleHelp, ClipboardList, ClipboardPlus, Heart, LayoutDashboard, Search, Target, Trophy, UserPlus } from '@lucide/vue'
import type { Component } from 'vue'

const { user } = useUserSession()
const route = useRoute()
const open = ref(false)
watch(() => route.fullPath, () => { open.value = false })

const HULP = { tekst: 'Hulp', naar: '/hulp', icoon: CircleHelp }
const MENU: Record<Rol, { tekst: string, naar: string, icoon: Component, ook?: string }[]> = {
  schaatser: [{ tekst: 'Dashboard', naar: '/', icoon: LayoutDashboard }, { tekst: 'Wedstrijden', naar: '/wedstrijden', icoon: Trophy }, { tekst: 'Trainingen', naar: '/trainingen', icoon: ClipboardList }, { tekst: 'Doelen', naar: '/doelen', icoon: Target }, HULP],
  trainer: [{ tekst: 'Dashboard', naar: '/', icoon: LayoutDashboard, ook: '/trainer/schaatsers' }, { tekst: 'Trainingen', naar: '/trainer/trainingen', icoon: ClipboardList }, { tekst: 'Nieuwe training', naar: '/trainer/nieuwe-training', icoon: ClipboardPlus }, { tekst: 'Nieuwe wedstrijd', naar: '/trainer/nieuwe-wedstrijd', icoon: CalendarPlus }, { tekst: 'Schaatser uitnodigen', naar: '/trainer/uitnodigen', icoon: UserPlus }, HULP],
  supporter: [{ tekst: 'Mijn favorieten', naar: '/', icoon: Heart, ook: '/s' }, { tekst: 'Zoeken', naar: '/zoeken', icoon: Search }, HULP],
}
</script>

<template>
  <div v-if="user" class="raam" @keydown.esc="open = false">
    <header class="balk">
      <NuxtLink to="/" class="merk">SkateStats</NuxtLink>
      <button class="hamburger" :aria-expanded="open" aria-controls="menu" @click="open = !open">
        <span class="sr">Menu</span><span v-for="i in 3" :key="i" class="streep" />
      </button>
    </header>
    <nav id="menu" :class="{ open }" aria-label="Hoofdmenu">
      <NuxtLink to="/" class="merk">SkateStats</NuxtLink>
      <ul>
        <li v-for="m in MENU[user.rol]" :key="m.tekst">
          <NuxtLink :to="m.naar" :class="{ actief: route.path.startsWith(`${m.ook ?? (m.naar === '/' ? '?' : m.naar)}/`) }"><component :is="m.icoon" :size="20" aria-hidden="true" />{{ m.tekst }}</NuxtLink>
        </li>
      </ul>
      <ProfielMenu />
    </nav>
    <main><slot /></main>
  </div>
  <!-- Gasten (zonder account) zien alleen het merk en Inloggen (17a-d). -->
  <div v-else class="gast">
    <header class="balk">
      <NuxtLink to="/zoeken" class="merk">SkateStats</NuxtLink>
      <span class="rechts"><NuxtLink to="/hulp">Hulp</NuxtLink><NuxtLink to="/inloggen" class="knop tweede inlog">Inloggen</NuxtLink></span>
    </header>
    <main><slot /></main>
  </div>
</template>

<style scoped>
.gast main { max-width: 80rem; margin: 0 auto; }
.inlog { width: auto; padding: .45rem 1rem; }
.rechts { display: flex; align-items: center; gap: 1rem; }
.sr { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
.merk { font-size: 1.25rem; color: var(--tekst); text-decoration: none; }
.balk { display: flex; justify-content: space-between; align-items: center; padding: .6rem 1.25rem; border-bottom: 4px solid var(--accent); }
.hamburger { display: grid; gap: 5px; padding: .7rem .5rem; background: none; border: 0; cursor: pointer; }
.streep { width: 24px; height: 3px; background: var(--tekst); }
nav { display: none; flex-direction: column; gap: 1.25rem; padding: 1.25rem; background: var(--vlak); }
nav.open { display: flex; }
nav > .merk { display: none; }
main { padding: 1.5rem 1.25rem; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: .15rem; }
li > * { display: flex; align-items: center; gap: .7rem; padding: .55rem .75rem; border-radius: var(--straal); color: var(--tekst); text-decoration: none; font-weight: 500; }
li > .router-link-exact-active, li > .actief { background: var(--accent); color: var(--op-accent); font-weight: 700; }
@media (min-width: 56rem) {
  .raam { display: grid; grid-template-columns: 16rem minmax(0, 1fr); min-height: 100dvh; }
  .raam .balk { display: none; }
  nav { display: flex; position: sticky; top: 0; height: 100dvh; overflow-y: auto; border-right: 1px solid var(--lijn); }
  nav > .merk { display: block; }
  main { padding: 2rem 2.5rem; }
}
</style>
