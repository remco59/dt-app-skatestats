<script setup lang="ts">
// Eigen accountgegevens, bereikbaar via het profielkaartje (K64)
const { user } = useUserSession()
const { data: account } = await useFetch('/api/account', { key: 'account' })
</script>

<template>
  <div class="stapel profiel">
    <h1>Profiel</h1>
    <p v-if="!account || !user" class="fout" role="alert">Je profiel kon niet worden geladen. Vernieuw de pagina.</p>
    <template v-else>
      <dl>
        <div><dt>Naam</dt><dd>{{ account.naam }}</dd></div>
        <div><dt>E-mailadres</dt><dd>{{ account.email }}</dd></div>
        <div><dt>Rollen</dt><dd>{{ user.rollen.map(r => ROLNAAM[r]).join(', ') }}</dd></div>
      </dl>
      <NuxtLink v-if="user.rollen.length < ROLLEN.length" to="/rol-toevoegen">Rol toevoegen</NuxtLink>
      <NuxtLink v-if="user.rollen.includes('schaatser')" :to="`/s/${account.slug}`">Bekijk je openbare profiel</NuxtLink>
    </template>
  </div>
</template>

<style scoped>
.profiel { max-width: 34rem; }
dl { margin: 0; }
dl div { display: flex; justify-content: space-between; gap: 1rem; padding: .7rem .25rem; border-bottom: 1px solid var(--lijn); }
dt { color: var(--zacht); }
dd { margin: 0; text-align: right; overflow-wrap: anywhere; font-weight: 600; }
</style>
