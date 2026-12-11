<script setup lang="ts">
// Schermen 7a, 7b, 7c en 13e
const route = useRoute()
const id = Number(route.params.id)
const { data: rit, refresh } = await useFetch(`/api/ritten/${id}`, { key: `rit-${id}` })
const formulier = ref<'tussentijden' | 'koppeling' | 'verwijderen'>()
const { bezig, melding, antwoord, verstuur } = useFormulier()

const heeftPunten = computed(() => !!rit.value && meetpunten(rit.value.afstand).length > 1)

async function ververs() {
  formulier.value = undefined
  await Promise.all([refresh(), refreshNuxtData('ritten')])
}
/** Na koppelen kan het resultaat onder een andere rit staan. */
async function naar(nieuwId: number) {
  clearNuxtData(`rit-${nieuwId}`)
  await ververs().catch(() => {})
  if (nieuwId !== id) await navigateTo(`/wedstrijden/${nieuwId}`, { replace: true })
}
async function vraag(ja: boolean) {
  if (await verstuur(`/api/ritten/${id}/vraag`, { ja })) await naar((antwoord.value as { id: number }).id)
}
async function verwijder() {
  try { await $fetch(`/api/ritten/${id}`, { method: 'DELETE' }) }
  catch { formulier.value = undefined; melding.value = 'Verwijderen is niet gelukt.'; return }
  await refreshNuxtData('ritten')
  await navigateTo('/wedstrijden')
}
</script>

<template>
  <div class="stapel">
    <NuxtLink to="/wedstrijden" class="terug">‹ Wedstrijden</NuxtLink>
    <p v-if="!rit">Deze wedstrijd bestaat niet.</p>
    <template v-else>
      <div>
        <h1>{{ rit.naam }}</h1>
        <p class="zacht">{{ [toonDatum(rit.datum, true), `${rit.afstand} m`, rit.locatie].filter(Boolean).join(' · ') }}</p>
      </div>
      <p><span class="label" :class="rit.status">{{ rit.status === 'gepland' ? 'Gepland' : 'Gereden' }}</span></p>
      <p v-if="melding" class="fout" role="alert">{{ melding }}</p>

      <template v-if="rit.status === 'gepland'">
        <p>Nog geen resultaat.</p>
        <button class="knop tweede smal" @click="formulier = 'verwijderen'">Wedstrijd verwijderen</button>
      </template>

      <template v-else>
        <div v-if="rit.kandidaat" class="vraag stapel">
          <h2>Is dit jouw wedstrijd?</h2>
          <p>Op dezelfde dag en afstand staat <strong>{{ rit.kandidaat.naam }}</strong> ({{ rit.kandidaat.status === 'gepland' ? 'gepland' : 'zelf ingevoerd' }}). Hoort dit resultaat daarbij?</p>
          <div class="naast">
            <button class="knop" :disabled="bezig" @click="vraag(true)">Ja</button>
            <button class="knop tweede" :disabled="bezig" @click="vraag(false)">Nee</button>
          </div>
        </div>

        <div class="stapel gereden-blok">
        <div class="boven">
          <section>
            <h2>Resultaat</h2>
            <p class="uitslag"><span class="tijd groot">{{ toonTijd(rit.eindtijd!) }}</span><span v-if="rit.records?.pr" class="badge pr">PR</span><span v-else-if="rit.records?.sb" class="badge sb">SB</span></p>
          </section>
          <section v-if="rit.records">
            <h2>PR en SB</h2>
            <RecordVergelijking :tijd="rit.eindtijd!" :records="rit.records" />
          </section>
        </div>

        <section v-if="heeftPunten">
          <h2>Tussentijden</h2>
          <template v-if="rit.tussentijden.length">
            <RondeOverzicht :afstand="rit.afstand" :eindtijd="rit.eindtijd!" :tussentijden="rit.tussentijden" />
            <button class="knop tweede smal" @click="formulier = 'tussentijden'">Tussentijden wijzigen</button>
          </template>
          <template v-else>
            <p class="zacht">Nog geen tussentijden. Vul ze in om je verval te zien.</p>
            <button class="knop smal" @click="formulier = 'tussentijden'">Tussentijden invullen</button>
          </template>
        </section>
        </div>

        <button v-if="rit.bron === 'ssr'" class="knop tweede smal" @click="formulier = 'koppeling'">Koppeling aanpassen</button>
        <template v-else>
          <p class="zacht">Dit resultaat heb je zelf ingevoerd.</p>
          <button class="knop tweede smal" @click="formulier = 'verwijderen'">Resultaat verwijderen</button>
        </template>
        <BronSsr v-if="rit.bron === 'ssr'" />
      </template>

      <TussentijdenFormulier v-if="formulier === 'tussentijden'" :rit="rit" @sluit="formulier = undefined" @klaar="ververs" />
      <KoppelingFormulier v-if="formulier === 'koppeling'" :rit="rit" @sluit="formulier = undefined" @klaar="naar" />
      <Venster v-if="formulier === 'verwijderen'" :titel="rit.status === 'gepland' ? 'Wedstrijd verwijderen' : 'Resultaat verwijderen'" @sluit="formulier = undefined">
        <div class="stapel">
          <p>Weet je zeker dat je <strong>{{ rit.naam }}</strong> wilt verwijderen? Dit kun je niet terugdraaien.</p>
          <button class="knop" @click="verwijder">Ja, verwijder</button>
          <button class="knop tweede" @click="formulier = undefined">Annuleren</button>
        </div>
      </Venster>
    </template>
  </div>
</template>

<style scoped>
section { display: flex; flex-direction: column; gap: .6rem; }
.smal { max-width: 20rem; }
.boven { display: grid; gap: 1rem; }
@container (min-width: 44rem) { .boven { grid-template-columns: auto minmax(0, 34rem); gap: 3rem; } }
@container (min-width: 100rem) {
  .gereden-blok { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 3rem; align-items: start; }
  .boven { grid-template-columns: 1fr; gap: 1.5rem; }
}
.uitslag { display: flex; align-items: center; gap: .8rem; }
.uitslag .badge { font-size: 1rem; }
.groot { font-size: 2.6rem; line-height: 1.1; }
.label { padding: .25rem .7rem; border-radius: 99px; font-weight: 700; font-size: .85rem; background: var(--vlak); }
.label.gereden { background: var(--accent); color: var(--op-accent); }
.vraag { padding: 1rem; border: 2px solid var(--accent-tekst); border-radius: var(--straal); }
.naast { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; max-width: 20rem; }
@media (min-width: 56rem) { .terug { display: none; } }
</style>
