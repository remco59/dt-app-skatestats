<script setup lang="ts">
// Tussentijden, rondetijden en verval van één rit (7b)
const props = defineProps<{ afstand: number, eindtijd: number, tussentijden: number[] }>()
const uitkomst = computed(() => berekenRondes(props.afstand, props.eindtijd, props.tussentijden))
</script>

<template>
  <div class="rondes">
    <div class="schuif">
      <table>
        <thead><tr><th scope="col">Afstand</th><th scope="col">Tijd</th><th scope="col">Ronde</th><th scope="col">Verval</th><th scope="col">Vs gem.</th></tr></thead>
        <tbody>
          <tr v-for="(r, i) in uitkomst.rondes" :key="r.meter">
            <th scope="row">{{ r.meter }} m</th>
            <td>{{ toonTijd(r.tijd) }}</td>
            <td>{{ i ? toonTijd(r.ronde) : '' }}</td>
            <td>{{ r.verval === null ? '' : toonVerschil(r.verval) }}</td>
            <td>{{ r.vsGemiddeld === null ? '' : toonVerschil(r.vsGemiddeld) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="uitkomst.gemiddeldVerval !== null" class="stapel">
      <RondeGrafiek :rondes="uitkomst.rondes.slice(1)" />
      <p>Gemiddeld verval: <strong>{{ toonVerschil(uitkomst.gemiddeldVerval) }} s per ronde</strong></p>
    </div>
    <p v-else class="zacht">Op deze afstand zijn er te weinig ronden om verval te berekenen.</p>
  </div>
</template>

<style scoped>
.rondes { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; align-items: start; }
@container (min-width: 52rem) { .rondes { grid-template-columns: minmax(0, 34rem) minmax(0, 34rem); gap: 2.5rem; } }
.schuif { overflow-x: auto; }
table { width: 100%; max-width: 34rem; border-collapse: collapse; font-variant-numeric: tabular-nums; }
th, td { padding: .45rem .25rem; text-align: right; border-bottom: 1px solid var(--lijn); white-space: nowrap; }
th:first-child { text-align: left; }
thead th { font-size: .85rem; font-weight: 500; color: var(--zacht); border-bottom: 2px solid var(--tekst); }
</style>
