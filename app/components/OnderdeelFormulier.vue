<script setup lang="ts">
// Scherm 12e
const props = defineProps<{ onderdeel?: Onderdeel }>()
const emit = defineEmits<{ sluit: [], bewaar: [o: Onderdeel], verwijder: [] }>()
const o = props.onderdeel
const soort = ref<'afstand' | 'duur' | 'geen'>(o?.afstandM ? 'afstand' : o?.duurS ? 'duur' : o ? 'geen' : 'afstand')
const rustSoort = ref<'tijd' | 'afstand' | 'geen'>(o?.rustM ? 'afstand' : o?.rustS ? 'tijd' : o ? 'geen' : 'tijd')
const f = reactive({ naam: o?.naam ?? '', herhalingen: String(o?.herhalingen ?? ''), afstand: String(o?.afstandM ?? ''), duur: o?.duurS ? minSec(o.duurS) : '', rust: o?.rustS ? minSec(o.rustS) : '', rustM: String(o?.rustM ?? '') })
const velden = ref<Record<string, string>>({})

function opslaan() {
  const v: Record<string, string> = {}
  const getal = (veld: 'herhalingen' | 'afstand' | 'rustM', max: number, verplicht = false) => {
    const t = f[veld].trim()
    if (!t && !verplicht) return null
    if (!/^\d+$/.test(t) || Number(t) < 1 || Number(t) > max) v[veld] = `Vul een getal in van 1 tot ${max}.`
    return Number(t)
  }
  const duur = (veld: 'duur' | 'rust', verplicht = false) => {
    if (!f[veld].trim() && !verplicht) return null
    const s = leesDuur(f[veld])
    if (s === undefined || (verplicht && !s)) v[veld] = 'Vul in als min:sec, bijvoorbeeld 2:00.'
    return s || null
  }
  if (!f.naam.trim()) v.naam = 'Vul dit in.'
  const uit: Onderdeel = {
    naam: f.naam.trim(),
    herhalingen: getal('herhalingen', 999),
    afstandM: soort.value === 'afstand' ? getal('afstand', 100000, true) : null,
    duurS: soort.value === 'duur' ? duur('duur', true) : null,
    // De tijd mag leeg blijven: dan is er geen rust.
    rustS: rustSoort.value === 'tijd' ? duur('rust') : null,
    rustM: rustSoort.value === 'afstand' ? getal('rustM', 100000, true) : null,
  }
  velden.value = v
  if (!Object.keys(v).length) emit('bewaar', uit)
}
</script>

<template>
  <Venster titel="Onderdeel" @sluit="emit('sluit')">
    <form class="stapel" novalidate @submit.prevent="opslaan">
      <InvoerVeld v-model="f.naam" label="Naam" maxlength="80" :fout="velden.naam" />
      <InvoerVeld v-model="f.herhalingen" label="Herhalingen (optioneel)" inputmode="numeric" autocomplete="off" :fout="velden.herhalingen" />
      <Tabs v-model="soort" naam="Afstand of duur" :opties="[['afstand', 'Afstand'], ['duur', 'Duur'], ['geen', 'Geen']]" />
      <InvoerVeld v-if="soort === 'afstand'" v-model="f.afstand" label="Afstand in meters" inputmode="numeric" autocomplete="off" :fout="velden.afstand" />
      <InvoerVeld v-if="soort === 'duur'" v-model="f.duur" label="Duur (min:sec)" placeholder="10:00" autocomplete="off" :fout="velden.duur" />
      <div>
        <p class="kop">Rust</p>
        <Tabs v-model="rustSoort" naam="Rust" :opties="[['tijd', 'Tijd'], ['afstand', 'Afstand'], ['geen', 'Geen']]" />
      </div>
      <InvoerVeld v-if="rustSoort === 'afstand'" v-model="f.rustM" label="Rust in meters" inputmode="numeric" placeholder="200" autocomplete="off" :fout="velden.rustM" />
      <InvoerVeld v-if="rustSoort === 'tijd'" v-model="f.rust" label="Rust (min:sec, optioneel)" placeholder="2:00" autocomplete="off" :fout="velden.rust" />
      <button class="knop">Opslaan</button>
      <button v-if="onderdeel" type="button" class="knop tweede" @click="emit('verwijder')">Verwijderen</button>
    </form>
  </Venster>
</template>

<style scoped>
.kop { font-weight: 600; font-size: .9rem; margin-bottom: .3rem; }
</style>
