<script setup lang="ts">
// Scherm 13f: doorlopende tijden sinds de start (K38)
const props = defineProps<{ rit: { id: number, afstand: number, eindtijd: number | null, tussentijden: number[] } }>()
const emit = defineEmits<{ sluit: [], klaar: [] }>()
const { bezig, melding, velden, verstuur } = useFormulier()
const punten = meetpunten(props.rit.afstand)
const tijden = ref(punten.slice(0, -1).map((_, i) => props.rit.tussentijden[i] ? toonTijd(props.rit.tussentijden[i]) : ''))
const alle = computed(() => [...tijden.value.map(t => leesTijd(t)), props.rit.eindtijd ?? undefined])

function ronde(i: number) {
  const nu = alle.value[i]
  const vorige = i ? alle.value[i - 1] : 0
  return nu !== undefined && vorige !== undefined && nu > vorige ? toonTijd(nu - vorige) : ''
}
async function bewaar(lijst: string[]) {
  if (await verstuur(`/api/ritten/${props.rit.id}/tussentijden`, { tijden: lijst }, 'PUT')) emit('klaar')
}
</script>

<template>
  <Venster titel="Tussentijden" @sluit="emit('sluit')">
    <form class="stapel" novalidate @submit.prevent="bewaar(tijden)">
      <p><strong>{{ rit.afstand }} m · {{ toonTijd(rit.eindtijd!) }}</strong><br><span class="zacht">Vul de tijd sinds de start in.</span></p>
      <table>
        <thead><tr><th scope="col">Punt</th><th scope="col">Tijd</th><th scope="col">Ronde</th></tr></thead>
        <tbody>
          <tr v-for="(meter, i) in punten" :key="meter">
            <th scope="row">{{ meter }} m</th>
            <td v-if="i < tijden.length">
              <input v-model="tijden[i]" :aria-label="`Tijd op ${meter} meter`" inputmode="text" autocomplete="off" :aria-invalid="!!velden[i]">
              <p v-if="velden[i]" class="fout">{{ velden[i] }}</p>
            </td>
            <td v-else class="tijd finish">{{ toonTijd(rit.eindtijd!) }}</td>
            <td class="tijd zacht">{{ ronde(i) }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig">Opslaan</button>
      <button v-if="rit.tussentijden.length" type="button" class="knop tweede" :disabled="bezig" @click="bewaar([])">Tussentijden wissen</button>
    </form>
  </Venster>
</template>

<style scoped>
table { width: 100%; border-collapse: collapse; }
th, td { padding: .35rem .25rem; text-align: left; vertical-align: baseline; }
tbody th { white-space: nowrap; padding-right: 1rem; }
th:last-child, td:last-child { text-align: right; }
thead th { font-size: .85rem; font-weight: 500; color: var(--zacht); }
input { width: 100%; max-width: 9rem; padding: .5rem .7rem; border: 2px solid var(--rand); border-radius: var(--straal); background: var(--achtergrond); font-variant-numeric: tabular-nums; }
input[aria-invalid='true'] { border-color: var(--fout); }
.finish { padding: .6rem .95rem; }
</style>
