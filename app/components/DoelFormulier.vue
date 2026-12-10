<script setup lang="ts">
// Schermen 11c en 11d
type Rij = { afstand: number, beste: number | null, verbetering: number | null, doelen: { tijd: number, einddatum: string }[] }
const props = defineProps<{ rijen: Rij[], afstand?: number }>()
const emit = defineEmits<{ sluit: [], klaar: [afstand: number] }>()
const { bezig, melding, velden, verstuur } = useFormulier()
const id = useId()
const wijzig = props.rijen.find(r => r.afstand === props.afstand)?.doelen[0]
const f = reactive({ afstand: props.afstand ?? '' as number | '', einddatum: wijzig?.einddatum ?? '', doeltijd: wijzig ? toonTijd(wijzig.tijd) : '' })
const rij = computed(() => props.rijen.find(r => r.afstand === f.afstand))
const teWeinig = computed(() => rij.value?.verbetering === null)
// Alleen met een geldige einddatum weten we hoever we vooruit moeten rekenen.
const datumOk = computed(() => f.einddatum >= vandaag())
const realistisch = computed(() => rij.value && datumOk.value ? realistischeTijd(rij.value.afstand, rij.value, vandaag(), f.einddatum) : null)

async function opslaan() {
  if (await verstuur('/api/doelen', { ...f })) emit('klaar', Number(f.afstand))
}
</script>

<template>
  <Venster :titel="wijzig ? 'Doel wijzigen' : 'Doel stellen'" @sluit="emit('sluit')">
    <form class="stapel" novalidate @submit.prevent="opslaan">
      <div class="veld">
        <label :for="id">Afstand</label>
        <select :id="id" v-model="f.afstand" :disabled="!!afstand" :aria-invalid="!!velden.afstand">
          <option value="" disabled>Kies een afstand</option>
          <option v-for="r in rijen" :key="r.afstand" :value="r.afstand">{{ r.afstand }} m</option>
        </select>
        <p v-if="velden.afstand" class="fout">{{ velden.afstand }}</p>
      </div>
      <InvoerVeld v-model="f.einddatum" label="Einddatum" type="date" :min="vandaag()" :fout="velden.einddatum" />
      <dl v-if="rij" aria-live="polite">
        <div><dt>Beste tijd</dt><dd :class="{ tijd: rij.beste }">{{ rij.beste ? toonTijd(rij.beste) : 'Nog geen resultaat' }}</dd></div>
        <div><dt>Realistisch</dt><dd :class="{ tijd: realistisch }">{{ realistisch ? toonTijd(realistisch) : teWeinig ? 'Te weinig gegevens' : datumOk ? 'Niet te berekenen' : 'Kies eerst een einddatum' }}</dd></div>
      </dl>
      <p v-if="teWeinig" class="zacht">Minder dan 2 seizoenen aan resultaten, dus geen realistische tijd.</p>
      <button v-if="realistisch" type="button" class="knop tweede" @click="f.doeltijd = toonTijd(realistisch)">Neem realistisch over</button>
      <InvoerVeld v-model="f.doeltijd" label="Doeltijd" placeholder="1:17.00" autocomplete="off" :fout="velden.doeltijd" />
      <p v-if="!wijzig && rij?.doelen.length" class="zacht">Je hebt al een doel op deze afstand. Dit wordt je nieuwe doel; het oude blijft terug te zien.</p>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig">Opslaan</button>
    </form>
  </Venster>
</template>

<style scoped>
.veld { display: flex; flex-direction: column; gap: .3rem; }
label { font-weight: 600; font-size: .9rem; }
select { font: inherit; color: inherit; padding: .7rem .8rem; border: 2px solid var(--rand); border-radius: var(--straal); background: var(--achtergrond); }
select:disabled { opacity: .7; }
select[aria-invalid='true'] { border-color: var(--fout); }
dl { margin: 0; padding: .4rem .9rem; background: var(--vlak); border-radius: var(--straal); }
dl div { display: flex; justify-content: space-between; gap: 1rem; padding: .35rem 0; }
dd { margin: 0; text-align: right; }
</style>
