<script setup lang="ts">
// Korte versie van docs/SkateStats_handleiding_v1.0. Wijzig je hier iets, pas dan ook de handleiding aan.
definePageMeta({ toegang: 'iedereen' })
useHead({ title: 'Hulp · SkateStats' })
const { user } = useUserSession()
type Wie = Rol | 'gast'
const tab = ref<Wie>(user.value?.rol ?? 'gast')
</script>

<template>
  <div class="stapel hulp">
    <h1>Hulp</h1>
    <Tabs v-model="tab" naam="Hulp voor" :opties="[['schaatser', 'Schaatser'], ['trainer', 'Trainer'], ['supporter', 'Supporter'], ['gast', 'Gast']]" />

    <div class="delen">
      <template v-if="tab === 'schaatser'">
        <section>
          <h2>Resultaten</h2>
          <p>Koppel je profiel van SpeedskatingResults.com onder <NuxtLink to="/instellingen/ssr">Instellingen, SSR-profiel</NuxtLink>. De app haalt daarna elk uur je resultaten op.</p>
          <p>Onder <strong>Wedstrijden</strong> plan je wedstrijden in en voer je zelf een resultaat in, bijvoorbeeld van een test. Open een gereden wedstrijd om tussentijden in te vullen: de opening en de tijd na elke ronde van 400 meter. Je ziet dan je verval per ronde.</p>
        </section>
        <section>
          <h2>Doelen</h2>
          <p>Stel per afstand een doeltijd en een einddatum. De realistische tijd is een schatting van wat je op de einddatum kunt rijden, op basis van minstens 2 seizoenen aan resultaten. Het is geen belofte.</p>
        </section>
        <section>
          <h2>Trainingen</h2>
          <p>Maak een training vanuit een template of leeg, met onderdelen zoals 8 x 400 m, 2 min rust. Laat hem wekelijks herhalen en vink hem af als je klaar bent. Trainingen van je trainer kun je afvinken, verplaatsen en kopiëren.</p>
        </section>
        <section>
          <h2>Trainer en privacy</h2>
          <p>Een trainer nodigt je uit met een link. Na accepteren ziet je trainer je resultaten, doelen en trainingen. Onder <strong>Instellingen, Mijn trainers</strong> beëindig je een koppeling.</p>
          <p>Resultaten zijn altijd openbaar, trainingen nooit. Onder <strong>Instellingen, Privacy</strong> kies je wat er nog meer op je openbare profiel staat.</p>
        </section>
      </template>

      <template v-else-if="tab === 'trainer'">
        <section>
          <h2>Schaatsers uitnodigen</h2>
          <p>Kies <strong>Schaatser uitnodigen</strong> en <strong>Link maken</strong>. Stuur de link of laat de QR-code scannen. Een link werkt één keer, is 7 dagen geldig en is alleen direct na het maken te zien.</p>
        </section>
        <section>
          <h2>Meekijken</h2>
          <p>Op je dashboard staan je schaatsers. Kies er een voor doelen, resultaten met tussentijden, open trainingen en geplande wedstrijden.</p>
        </section>
        <section>
          <h2>Trainingen en wedstrijden</h2>
          <p><strong>Nieuwe training</strong> gaat in twee stappen: eerst de inhoud, dan toewijzen aan één of meer schaatsers. Per schaatser kun je het moment aanpassen. Onder <strong>Trainingen</strong> zie je per week wie al afvinkte.</p>
          <p>Met <strong>Nieuwe wedstrijd</strong> plan je een wedstrijd in voor meer schaatsers tegelijk.</p>
        </section>
        <section>
          <h2>Koppeling beëindigen</h2>
          <p>Daarna zie je geen gegevens meer van de schaatser. De schaatser houdt alles.</p>
        </section>
      </template>

      <template v-else-if="tab === 'supporter'">
        <section>
          <h2>Favorieten</h2>
          <p>Zoek een schaatser onder <strong>Zoeken</strong>, open het profiel en kies <strong>Favoriet maken</strong>. Op je dashboard zie je je favorieten en hun laatste wedstrijden.</p>
          <p>Bij een wedstrijd van SpeedskatingResults.com zie je ook de andere deelnemers die SkateStats gebruiken. Dat is geen volledige uitslag.</p>
        </section>
      </template>

      <template v-else>
        <section>
          <h2>Zonder account</h2>
          <p>Je kunt elke schaatser <NuxtLink to="/zoeken">zoeken</NuxtLink> en het openbare profiel bekijken: beste tijden en resultaten met tussentijden. De rest zie je alleen als de schaatser dat openbaar maakte.</p>
        </section>
      </template>

      <section>
        <h2>Lukt iets niet?</h2>
        <p>Resultaten komen elk uur binnen, zodra ze op SpeedskatingResults.com staan. Links in e-mails en uitnodigingen werken één keer; vraag anders een nieuwe. Mis je iets in het menu, klik dan op je naam onderaan het menu: daar wissel je van rol en staan je instellingen.</p>
      </section>
    </div>
    <BronSsr />
  </div>
</template>

<style scoped>
.hulp > .tabs { max-width: 38rem; }
.delen { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(24rem, 100%), 1fr)); gap: 1.5rem 3rem; }
section { max-width: 44rem; }
section { display: flex; flex-direction: column; gap: .5rem; }
</style>
