<script setup lang="ts">
// Scherm 5d: samen één datum en tijd, per schaatser aan te passen (K34)
defineProps<{ bezig: boolean, melding: string, velden: Record<string, string>, terug?: boolean }>()
const emit = defineEmits<{ terug: [], toewijzen: [p: { plannen: { schaatserId: number, datum: string, tijd: string }[], weken: number }] }>()
const { data: schaatsers } = useFetch('/api/trainer/schaatsers', { key: 'schaatsers', lazy: true })
const id = useId()
const f = reactive({ ids: [] as number[], datum: vandaag(), tijd: '', weken: 1, anders: {} as Record<number, { datum: string, tijd: string }> })
const gekozen = computed(() => schaatsers.value?.filter(s => f.ids.includes(s.id)) ?? [])

function pasAan(sid: number) {
  if (f.anders[sid]) delete f.anders[sid]
  else f.anders[sid] = { datum: f.datum, tijd: f.tijd }
}
const verstuur = () => emit('toewijzen', { weken: f.weken, plannen: gekozen.value.map(s => ({ schaatserId: s.id, ...f.anders[s.id] ?? { datum: f.datum, tijd: f.tijd } })) })
</script>

<template>
  <form class="stapel" novalidate @submit.prevent="verstuur">
    <fieldset>
      <legend>Schaatsers</legend>
      <p v-if="schaatsers && !schaatsers.length" class="zacht">Je hebt nog geen schaatsers. <NuxtLink to="/trainer/uitnodigen">Nodig er een uit.</NuxtLink></p>
      <label v-for="s in schaatsers" :key="s.id" class="keuze"><input v-model="f.ids" type="checkbox" :value="s.id">{{ s.naam }}</label>
      <p v-if="velden.plannen || velden.schaatsers" class="fout">{{ velden.schaatsers ?? velden.plannen }}</p>
    </fieldset>
    <div class="naast">
      <InvoerVeld v-model="f.datum" label="Datum" type="date" />
      <InvoerVeld v-model="f.tijd" label="Tijd (optioneel)" type="time" />
    </div>
    <div class="veld">
      <label :for="id">Herhalen</label>
      <select :id="id" v-model.number="f.weken">
        <option :value="1">Niet herhalen</option>
        <option v-for="w in 11" :key="w" :value="w + 1">Elke week, {{ w + 1 }} weken lang</option>
      </select>
    </div>
    <div v-if="gekozen.length > 1">
      <p class="kop">Per schaatser</p>
      <div v-for="s in gekozen" :key="s.id" class="rij">
        <div class="kopregel"><span><strong>{{ s.naam }}</strong> <span class="zacht">{{ f.anders[s.id] ? 'eigen moment' : 'zelfde' }}</span></span><button type="button" class="link" @click="pasAan(s.id)">{{ f.anders[s.id] ? 'Toch zelfde' : 'Aanpassen' }}</button></div>
        <div v-if="f.anders[s.id]" class="naast">
          <InvoerVeld v-model="f.anders[s.id]!.datum" label="Datum" type="date" />
          <InvoerVeld v-model="f.anders[s.id]!.tijd" label="Tijd (optioneel)" type="time" />
        </div>
      </div>
    </div>
    <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
    <button class="knop" :disabled="bezig">Toewijzen</button>
    <button v-if="terug" type="button" class="knop tweede" @click="emit('terug')">Terug</button>
  </form>
</template>

<style scoped>
.naast { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; align-items: start; }
.kop { font-weight: 700; }
.rij { padding: .6rem 0; border-bottom: 1px solid var(--lijn); }
.kopregel { display: flex; justify-content: space-between; gap: 1rem; margin-bottom: .2rem; }
.veld { display: flex; flex-direction: column; gap: .3rem; }
.veld label { font-weight: 600; font-size: .9rem; }
select { font: inherit; color: inherit; padding: .7rem .8rem; border: 2px solid var(--rand); border-radius: var(--straal); background: var(--achtergrond); }
</style>
