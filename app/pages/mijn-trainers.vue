<script setup lang="ts">
// Schermen 15a en 15b
const { user } = useUserSession()
if (user.value?.rol !== 'schaatser') await navigateTo('/')
const { data, refresh } = await useFetch('/api/koppelingen')
const weg = ref<{ id: number, naam: string }>()
async function klaar() {
  weg.value = undefined
  await refresh()
}
</script>

<template>
  <div class="stapel trainers">
    <h1>Mijn trainers</h1>
    <p v-if="!data" class="fout" role="alert">Je trainers konden niet worden geladen. Vernieuw de pagina.</p>
    <template v-else>
      <p>{{ data.nu.length ? 'Deze trainers zien nu je resultaten, doelen en trainingen.' : 'Je hebt geen trainer. Een trainer kan je uitnodigen met een link.' }}</p>
      <ul>
        <li v-for="t in data.nu" :key="t.id"><span><strong>{{ t.naam }}</strong><small class="zacht">Gekoppeld sinds {{ toonDatum(t.sinds) }}</small></span><button class="link" @click="weg = t">Beëindigen</button></li>
      </ul>
      <template v-if="data.eerder.length">
        <h2>Eerdere trainers</h2>
        <ul>
          <li v-for="t in data.eerder" :key="t.id"><span><strong>{{ t.naam }}</strong><small class="zacht">Was gekoppeld, begonnen op {{ toonDatum(t.sinds) }}</small></span></li>
        </ul>
      </template>
    </template>
    <BeeindigFormulier v-if="weg" :koppeling-id="weg.id" :naam="weg.naam" kijker="schaatser" @sluit="weg = undefined" @klaar="klaar" />
  </div>
</template>

<style scoped>
.trainers { max-width: 34rem; }
ul { list-style: none; margin: 0; padding: 0; }
li { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .7rem .25rem; border-bottom: 1px solid var(--lijn); }
small { display: block; }
</style>
