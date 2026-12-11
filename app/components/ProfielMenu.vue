<script setup lang="ts">
// Profielkaartje onderaan het menu (K64): rol wisselen, profiel, instellingen en uitloggen.
import { Check, ChevronsUpDown, LogOut, Plus, Settings, User } from '@lucide/vue'

const { user, fetch: ververs, clear } = useUserSession()
const { data: account } = useFetch('/api/account', { key: 'account' })
const route = useRoute()
const open = ref(false)
const doos = useTemplateRef('doos')
const knop = useTemplateRef('knop')
const naam = computed(() => account.value?.naam ?? user.value?.voornaam ?? '')

const buiten = (e: MouseEvent) => { if (!doos.value?.contains(e.target as Node)) open.value = false }
onMounted(() => document.addEventListener('click', buiten))
onUnmounted(() => document.removeEventListener('click', buiten))
watch(() => route.fullPath, () => { open.value = false })
function sluit() {
  if (!open.value) return
  open.value = false
  knop.value?.focus()
}

async function wissel(rol: Rol) {
  open.value = false
  if (rol === user.value?.rol) return
  await $fetch('/api/rol', { method: 'PUT', body: { rol } }).catch(() => {})
  await ververs()
  await navigateTo(user.value ? '/' : '/inloggen')
}
async function uitloggen() {
  await clear()
  clearNuxtData('account')
  await navigateTo('/inloggen')
}
</script>

<template>
  <div v-if="user" ref="doos" class="doos" @keydown.esc.stop="sluit">
    <div v-if="open" id="profielmenu" class="paneel">
      <p class="wie"><strong>{{ naam }}</strong><small class="zacht">{{ account?.email }}</small></p>
      <div class="groep" role="group" aria-label="Rol">
        <p class="kopje zacht">Je bent nu</p>
        <button v-for="r in user.rollen" :key="r" class="item" :aria-pressed="r === user.rol" @click="wissel(r)">
          {{ ROLNAAM[r] }}<Check v-if="r === user.rol" class="vink" :size="18" aria-hidden="true" />
        </button>
        <NuxtLink v-if="user.rollen.length < ROLLEN.length" to="/rol-toevoegen" class="item"><Plus :size="18" aria-hidden="true" />Rol toevoegen</NuxtLink>
      </div>
      <div class="groep">
        <NuxtLink to="/profiel" class="item"><User :size="18" aria-hidden="true" />Profiel</NuxtLink>
        <!-- Alleen de schaatser heeft iets in te stellen. -->
        <NuxtLink v-if="user.rol === 'schaatser'" to="/instellingen" class="item"><Settings :size="18" aria-hidden="true" />Instellingen</NuxtLink>
      </div>
      <div class="groep">
        <button class="item uit" @click="uitloggen"><LogOut :size="18" aria-hidden="true" />Uitloggen</button>
      </div>
    </div>
    <button ref="knop" class="kaart" :aria-expanded="open" aria-controls="profielmenu" @click="open = !open">
      <span class="initialen" aria-hidden="true">{{ account?.initialen ?? naam.charAt(0) }}</span>
      <span class="tekst"><strong>{{ naam }}</strong><small class="zacht">{{ ROLNAAM[user.rol] }}</small></span>
      <ChevronsUpDown :size="18" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.doos { position: relative; margin-top: auto; }
.kaart { display: flex; align-items: center; gap: .7rem; width: 100%; padding: .55rem .6rem; border: 1px solid var(--lijn); border-radius: var(--straal); background: var(--achtergrond); text-align: left; cursor: pointer; }
.kaart:hover { border-color: var(--rand); }
.initialen { display: grid; place-items: center; flex: none; width: 2.4rem; height: 2.4rem; border-radius: 50%; background: var(--accent); color: var(--op-accent); font-weight: 700; font-size: .9rem; }
.tekst { flex: 1; min-width: 0; }
.tekst strong, .wie strong, small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.3; }
svg { flex: none; }
.paneel { margin-bottom: .5rem; border: 1px solid var(--rand); border-radius: var(--straal); background: var(--achtergrond); overflow: hidden; }
.wie { padding: .7rem .8rem; }
.groep { padding: .35rem; border-top: 1px solid var(--lijn); }
.kopje { padding: .2rem .5rem; font-size: .8rem; }
.item { display: flex; align-items: center; gap: .65rem; width: 100%; padding: .5rem; border: 0; border-radius: 7px; background: none; color: var(--tekst); font-weight: 500; text-align: left; text-decoration: none; cursor: pointer; }
.item:hover { background: var(--vlak); }
.item[aria-pressed='true'] { font-weight: 700; }
.item:focus-visible { outline-offset: -3px; }
.vink { margin-left: auto; color: var(--accent-tekst); }
.uit { color: var(--fout); }
@media (min-width: 56rem) {
  .paneel { position: absolute; bottom: 100%; left: 0; right: 0; box-shadow: 0 8px 30px rgb(0 0 0 / .35); }
}
</style>
