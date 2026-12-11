<script setup lang="ts">
// Een tijd naast het PR en SB van voor die rit (K66)
import type { Records } from '#shared/utils/records'

const props = defineProps<{ tijd: number, records: Records }>()
const rijen = computed(() => ([['PR', props.records.vorigePr, props.records.pr], ['SB', props.records.vorigeSb, props.records.sb]] as const)
  .map(([naam, vorige, nieuw]) => ({ naam, vorige, nieuw, verschil: vorige && props.tijd - vorige.tijd })))
</script>

<template>
  <table>
    <thead><tr><th scope="col">Vergeleken met</th><th scope="col">Tijd</th><th scope="col">Verschil</th></tr></thead>
    <tbody>
      <tr v-for="r in rijen" :key="r.naam">
        <th scope="row">{{ r.nieuw && r.vorige ? `Vorige ${r.naam}` : r.naam }}<small v-if="r.vorige" class="zacht">{{ toonDatum(r.vorige.datum) }}</small></th>
        <template v-if="r.vorige">
          <td class="tijd">{{ toonTijd(r.vorige.tijd) }}</td>
          <td class="tijd" :class="{ sneller: r.verschil! < 0, langzamer: r.verschil! > 0 }">{{ toonVerschil(r.verschil!) }}</td>
        </template>
        <td v-else colspan="2" class="zacht">{{ r.naam === 'PR' ? 'Eerste tijd op deze afstand' : 'Eerste tijd dit seizoen' }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
table { width: 100%; max-width: 34rem; border-collapse: collapse; }
th, td { padding: .5rem .25rem; text-align: right; border-bottom: 1px solid var(--lijn); }
th:first-child { text-align: left; }
thead th { font-size: .85rem; font-weight: 500; color: var(--zacht); border-bottom: 2px solid var(--tekst); }
small { display: block; font-weight: 400; }
td.zacht { font-size: .9rem; }
</style>
