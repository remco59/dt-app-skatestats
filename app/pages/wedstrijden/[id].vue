<script setup lang="ts">
// Schermen 7a, 7b, 7c en 13e
const route = useRoute()
const id = Number(route.params.id)
const { data: rit, refresh } = await useFetch(`/api/ritten/${id}`, { key: `rit-${id}` })
const formulier = ref<'tussentijden' | 'koppeling' | 'verwijderen'>()
const { bezig, melding, antwoord, verstuur } = useFormulier()

const uitkomst = computed(() => rit.value?.eindtijd ? berekenRondes(rit.value.afstand, rit.value.eindtijd, rit.value.tussentijden) : undefined)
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

        <section>
          <h2>Resultaat</h2>
          <p class="tijd groot">{{ toonTijd(rit.eindtijd!) }}</p>
        </section>

        <section v-if="heeftPunten">
          <h2>Tussentijden</h2>
          <template v-if="uitkomst?.rondes.length">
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
            <template v-if="uitkomst.gemiddeldVerval !== null">
              <RondeGrafiek :rondes="uitkomst.rondes.slice(1)" />
              <p>Gemiddeld verval: <strong>{{ toonVerschil(uitkomst.gemiddeldVerval) }} s per ronde</strong></p>
            </template>
            <p v-else class="zacht">Op deze afstand zijn er te weinig ronden om verval te berekenen.</p>
            <button class="knop tweede smal" @click="formulier = 'tussentijden'">Tussentijden wijzigen</button>
          </template>
          <template v-else>
            <p class="zacht">Nog geen tussentijden. Vul ze in om je verval te zien.</p>
            <button class="knop smal" @click="formulier = 'tussentijden'">Tussentijden invullen</button>
          </template>
        </section>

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
.groot { font-size: 2.6rem; line-height: 1.1; }
.label { padding: .25rem .7rem; border-radius: 99px; font-weight: 700; font-size: .85rem; background: var(--vlak); }
.label.gereden { background: var(--accent); color: var(--op-accent); }
.vraag { padding: 1rem; border: 2px solid var(--accent-tekst); border-radius: var(--straal); }
.naast { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; max-width: 20rem; }
.schuif { overflow-x: auto; }
table { width: 100%; max-width: 34rem; border-collapse: collapse; font-variant-numeric: tabular-nums; }
th, td { padding: .45rem .25rem; text-align: right; border-bottom: 1px solid var(--lijn); white-space: nowrap; }
th:first-child { text-align: left; }
thead th { font-size: .85rem; font-weight: 500; color: var(--zacht); border-bottom: 2px solid var(--tekst); }
@media (min-width: 56rem) { .terug { display: none; } }
</style>
