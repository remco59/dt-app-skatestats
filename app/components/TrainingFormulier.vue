<script setup lang="ts">
// Schermen 12c (template kiezen) en 12d (training maken). Ook voor bewerken en voor een kopie.
// Een trainer maakt een training in twee stappen: inhoud (5b) en toewijzen (5d).
type Inhoud = { naam: string, omschrijving: string, onderdelen: Onderdeel[] }
const props = defineProps<{ begin?: Inhoud, bewerkId?: number, aantal?: number, trainer?: boolean }>()
const emit = defineEmits<{ sluit: [], klaar: [id: number] }>()
const { bezig, melding, velden, antwoord, verstuur } = useFormulier()
const id = useId()
const kiezen = ref(!props.begin)
const toewijzen = ref(false)
const basis = props.trainer ? '/api/trainer/trainingen' : '/api/trainingen'
const f = reactive({ naam: '', omschrijving: '', onderdelen: [] as Onderdeel[], datum: vandaag(), tijd: '', weken: 1, alsTemplate: false, gedeeld: false })
const vul = (i: Inhoud) => Object.assign(f, { naam: i.naam, omschrijving: i.omschrijving, onderdelen: i.onderdelen.map(o => ({ ...o })) })
if (props.begin) vul(props.begin)

const { data: templates, refresh, status } = useFetch('/api/templates', { immediate: !props.begin, lazy: true, key: 'templates' })
const soort = ref<'SkateStats' | 'Eigen' | 'Gedeeld'>('SkateStats')
const lijst = computed(() => templates.value?.filter(t => t.soort === soort.value) ?? [])
const fout = ref('')

function begin(i?: Inhoud) {
  if (i) vul(i)
  kiezen.value = false
}
async function template(tid: number, optie: { method: 'DELETE' } | { method: 'PUT', body: { gedeeld: boolean } }) {
  fout.value = ''
  try { await $fetch(`/api/templates/${tid}`, optie) }
  catch { fout.value = 'Dat is niet gelukt. Probeer het opnieuw.' }
  weg.value = undefined
  await refresh()
}
const weg = ref<number>() // template dat wacht op bevestiging

const open = ref<number | 'nieuw'>()
function bewaar(o: Onderdeel) {
  if (open.value === 'nieuw') f.onderdelen.push(o)
  else if (open.value !== undefined) f.onderdelen[open.value] = o
  open.value = undefined
}
function verwijder() {
  if (typeof open.value === 'number') f.onderdelen.splice(open.value, 1)
  open.value = undefined
}
function omhoog(i: number) { f.onderdelen.splice(i - 1, 0, ...f.onderdelen.splice(i, 1)) }

async function opslaan() {
  if (props.trainer && !props.bewerkId) {
    velden.value = f.naam.trim() ? {} : { naam: 'Vul dit in.' }
    toewijzen.value = !Object.keys(velden.value).length
    return
  }
  const { naam, omschrijving, onderdelen } = f
  const ok = props.bewerkId
    ? await verstuur(`${basis}/${props.bewerkId}`, { naam, omschrijving, onderdelen }, 'PUT')
    : await verstuur(basis, { ...f, gedeeld: f.alsTemplate && f.gedeeld })
  if (ok) emit('klaar', props.bewerkId ?? (antwoord.value as { id: number }).id)
}
async function wijsToe(plan: object) {
  const { naam, omschrijving, onderdelen, alsTemplate } = f
  if (await verstuur(basis, { naam, omschrijving, onderdelen, alsTemplate, gedeeld: alsTemplate && f.gedeeld, ...plan })) emit('klaar', (antwoord.value as { id: number }).id)
  // Zit de fout in de inhoud, dan terug naar stap 1.
  else if (['naam', 'omschrijving', 'onderdelen'].some(v => velden.value[v])) toewijzen.value = false
}
</script>

<template>
  <Venster :titel="bewerkId ? 'Training bewerken' : toewijzen ? 'Toewijzen, stap 2 van 2' : trainer && !kiezen ? 'Nieuwe training, stap 1 van 2' : 'Nieuwe training'" @sluit="emit('sluit')">
    <div v-if="kiezen" class="stapel">
      <button class="knop" @click="begin()">Leeg beginnen</button>
      <h3>Templates</h3>
      <Tabs v-model="soort" naam="Templates" :opties="[['SkateStats', 'SkateStats'], ['Eigen', 'Eigen'], ['Gedeeld', 'Gedeeld']]" />
      <p v-if="fout || status === 'error'" class="fout" role="alert">{{ fout || 'De templates konden niet worden geladen.' }}</p>
      <p v-else-if="templates && !lijst.length" class="zacht">{{ soort === 'Eigen' ? 'Je hebt nog geen eigen templates.' : 'Er zijn nog geen gedeelde templates.' }}</p>
      <ul>
        <li v-for="t in lijst" :key="t.id">
          <button type="button" class="rij" @click="begin(t)"><span><strong>{{ t.naam }}</strong><small class="zacht">{{ t.onderdelen.length === 1 ? '1 onderdeel' : `${t.onderdelen.length} onderdelen` }}</small></span><span aria-hidden="true">›</span></button>
          <div v-if="t.soort === 'Eigen'" class="beheer">
            <label class="keuze"><input type="checkbox" :checked="t.gedeeld" @change="template(t.id, { method: 'PUT', body: { gedeeld: !t.gedeeld } })">Delen met iedereen</label>
            <button type="button" class="link" @click="weg === t.id ? template(t.id, { method: 'DELETE' }) : weg = t.id">{{ weg === t.id ? 'Zeker weten? Verwijder' : 'Verwijderen' }}</button>
          </div>
        </li>
      </ul>
    </div>

    <ToewijsFormulier v-show="toewijzen" v-if="trainer && !kiezen && !bewerkId" :bezig="bezig" :melding="melding" :velden="velden" terug @terug="toewijzen = false" @toewijzen="wijsToe" />
    <form v-if="!kiezen" v-show="!toewijzen" class="stapel" novalidate @submit.prevent="opslaan">
      <p v-if="aantal && aantal > 1" class="zacht">Deze training {{ trainer ? `is ${aantal} keer ingepland. Je wijziging geldt voor allemaal.` : `staat op ${aantal} dagen. Je wijziging geldt voor alle dagen.` }}</p>
      <InvoerVeld v-model="f.naam" label="Naam" maxlength="80" :fout="velden.naam" />
      <div class="veld">
        <label :for="`${id}-o`">Omschrijving (optioneel)</label>
        <textarea :id="`${id}-o`" v-model="f.omschrijving" rows="3" maxlength="1000" />
        <p v-if="velden.omschrijving" class="fout">{{ velden.omschrijving }}</p>
      </div>
      <div>
        <p class="kop">Onderdelen</p>
        <ul>
          <li v-for="(o, i) in f.onderdelen" :key="i" class="onderdeel">
            <button type="button" class="rij" @click="open = i"><span><strong>{{ i + 1 }} {{ o.naam }}</strong><small class="zacht">{{ toonOnderdeel(o) }}</small></span><span aria-hidden="true">›</span></button>
            <button v-if="i" type="button" class="omhoog" :aria-label="`${o.naam} omhoog`" @click="omhoog(i)">↑</button>
          </li>
        </ul>
        <p v-if="velden.onderdelen" class="fout">{{ velden.onderdelen }}</p>
        <button type="button" class="link" @click="open = 'nieuw'">+ Onderdeel toevoegen</button>
      </div>
      <template v-if="!bewerkId">
        <div v-if="!trainer" class="naast">
          <InvoerVeld v-model="f.datum" label="Datum" type="date" :fout="velden.datum" />
          <InvoerVeld v-model="f.tijd" label="Tijd (optioneel)" type="time" :fout="velden.tijd" />
        </div>
        <div v-if="!trainer" class="veld">
          <label :for="`${id}-h`">Herhalen</label>
          <select :id="`${id}-h`" v-model.number="f.weken">
            <option :value="1">Niet herhalen</option>
            <option v-for="w in 11" :key="w" :value="w + 1">Elke week, {{ w + 1 }} weken lang</option>
          </select>
        </div>
        <div>
          <label class="keuze"><input v-model="f.alsTemplate" type="checkbox">Opslaan als template</label>
          <label v-if="f.alsTemplate" class="keuze"><input v-model="f.gedeeld" type="checkbox">Deel template met iedereen</label>
        </div>
      </template>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>
      <button class="knop" :disabled="bezig">{{ trainer && !bewerkId ? 'Volgende' : 'Opslaan' }}</button>
      <button v-if="!props.begin" type="button" class="knop tweede" @click="kiezen = true">Terug</button>
    </form>
  </Venster>
  <OnderdeelFormulier v-if="open !== undefined" :onderdeel="open === 'nieuw' ? undefined : f.onderdelen[open]" @sluit="open = undefined" @bewaar="bewaar" @verwijder="verwijder" />
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; }
h3, .kop { margin: 0; font-size: 1rem; font-weight: 700; }
li { border-bottom: 1px solid var(--lijn); }
.onderdeel { display: flex; align-items: center; }
.rij { display: flex; flex: 1; width: 100%; justify-content: space-between; align-items: center; gap: 1rem; padding: .65rem .25rem; border: 0; background: none; text-align: left; cursor: pointer; }
.rij:hover { background: var(--vlak); }
.rij small { display: block; }
.omhoog { width: 2.5rem; height: 2.5rem; border: 0; background: none; cursor: pointer; }
.beheer { display: flex; justify-content: space-between; align-items: center; padding: 0 .25rem .5rem; font-size: .9rem; }
.kop + ul + .link, .link { margin-top: .5rem; }
.beheer .link { margin: 0; }
.naast { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; align-items: start; }
.veld { display: flex; flex-direction: column; gap: .3rem; }
.veld label { font-weight: 600; font-size: .9rem; }
select, textarea { font: inherit; color: inherit; padding: .7rem .8rem; border: 2px solid var(--rand); border-radius: var(--straal); background: var(--achtergrond); }
textarea { resize: vertical; }
</style>
