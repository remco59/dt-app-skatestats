<script setup lang="ts">
const { user, fetch: ververs, clear } = useUserSession()
const route = useRoute()
const open = ref(false)
watch(() => route.fullPath, () => { open.value = false })

// Onderdelen zonder `naar` zijn nog niet gebouwd.
const MENU: Record<Rol, { tekst: string, naar?: string, ook?: string }[]> = {
  schaatser: [{ tekst: 'Dashboard', naar: '/' }, { tekst: 'Wedstrijden', naar: '/wedstrijden' }, { tekst: 'Trainingen', naar: '/trainingen' }, { tekst: 'Doelen', naar: '/doelen' }, { tekst: 'Mijn trainers', naar: '/mijn-trainers' }, { tekst: 'Privacy-instellingen', naar: '/privacy' }, { tekst: 'SSR-profiel', naar: '/ssr-profiel' }, { tekst: 'Hulp', naar: '/hulp' }],
  trainer: [{ tekst: 'Dashboard', naar: '/', ook: '/trainer/schaatsers' }, { tekst: 'Trainingen', naar: '/trainer/trainingen' }, { tekst: 'Nieuwe training', naar: '/trainer/nieuwe-training' }, { tekst: 'Nieuwe wedstrijd', naar: '/trainer/nieuwe-wedstrijd' }, { tekst: 'Schaatser uitnodigen', naar: '/trainer/uitnodigen' }, { tekst: 'Hulp', naar: '/hulp' }],
  supporter: [{ tekst: 'Mijn favorieten', naar: '/', ook: '/s' }, { tekst: 'Zoeken', naar: '/zoeken' }, { tekst: 'Hulp', naar: '/hulp' }],
}

async function wissel(rol: Rol) {
  if (rol === user.value?.rol) return
  await $fetch('/api/rol', { method: 'PUT', body: { rol } }).catch(() => {})
  await ververs()
  await navigateTo(user.value ? '/' : '/inloggen')
}
async function uitloggen() {
  await clear()
  await navigateTo('/inloggen')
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
      <div>
        <p class="zacht klein">Je bent nu</p>
        <div class="rollen">
          <button v-for="r in user.rollen" :key="r" :aria-pressed="r === user.rol" @click="wissel(r)">{{ ROLNAAM[r] }}</button>
        </div>
        <NuxtLink v-if="user.rollen.length < ROLLEN.length" to="/rol-toevoegen" class="klein">+ Rol toevoegen</NuxtLink>
      </div>
      <ul>
        <li v-for="m in MENU[user.rol]" :key="m.tekst">
          <NuxtLink v-if="m.naar" :to="m.naar" :class="{ actief: route.path.startsWith(`${m.ook ?? (m.naar === '/' ? '?' : m.naar)}/`) }">{{ m.tekst }}</NuxtLink>
          <span v-else class="zacht">{{ m.tekst }} <small>volgt</small></span>
        </li>
      </ul>
      <button class="uit" @click="uitloggen">Uitloggen</button>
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
.klein { font-size: .85rem; }
.gast main { max-width: 52rem; margin: 0 auto; }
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
li > * { display: block; padding: .55rem .75rem; border-radius: var(--straal); color: var(--tekst); text-decoration: none; font-weight: 500; }
li > span { color: var(--zacht); }
small { font-size: .75rem; opacity: .85; }
li > .router-link-exact-active, li > .actief { background: var(--accent); color: var(--op-accent); font-weight: 700; }
.rollen { display: flex; margin: .3rem 0 .4rem; border: 2px solid var(--rand); border-radius: var(--straal); overflow: hidden; }
.rollen button { flex: 1; padding: .4rem .2rem; border: 0; background: none; cursor: pointer; font-size: .85rem; }
.rollen button[aria-pressed='true'] { background: var(--tekst); color: var(--achtergrond); font-weight: 700; }
.rollen button:focus-visible { outline-offset: -4px; }
.uit { align-self: start; margin-top: auto; background: none; border: 0; padding: .55rem .75rem; cursor: pointer; font-weight: 600; }
@media (min-width: 56rem) {
  .raam { display: grid; grid-template-columns: 15rem 1fr; min-height: 100dvh; }
  .raam .balk { display: none; }
  nav { display: flex; position: sticky; top: 0; height: 100dvh; overflow-y: auto; border-right: 1px solid var(--lijn); }
  nav > .merk { display: block; }
  main { padding: 2rem 2.5rem; }
}
</style>
