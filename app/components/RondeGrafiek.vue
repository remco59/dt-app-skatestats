<script setup lang="ts">
// Rondetijden als lijn: hoe hoger, hoe langzamer.
const props = defineProps<{ rondes: { meter: number, ronde: number }[] }>()
const B = 320
const H = 120
const punten = computed(() => {
  const t = props.rondes.map(r => r.ronde)
  const [laag, hoog] = [Math.min(...t), Math.max(...t)]
  return props.rondes.map((r, i) => ({
    ...r,
    x: 30 + i * (B - 60) / (props.rondes.length - 1),
    y: hoog === laag ? 60 : 85 - (r.ronde - laag) / (hoog - laag) * 50,
    // Bij veel ronden alleen de eerste en laatste tijd tonen, anders lopen ze over elkaar.
    label: props.rondes.length <= 6 || i === 0 || i === props.rondes.length - 1,
  }))
})
</script>

<template>
  <svg :viewBox="`0 0 ${B} ${H}`" role="img" :aria-label="`Rondetijden: ${rondes.map(r => `${r.meter} meter ${toonTijd(r.ronde)}`).join(', ')}`">
    <polyline :points="punten.map(p => `${p.x},${p.y}`).join(' ')" />
    <g v-for="p in punten" :key="p.meter">
      <circle :cx="p.x" :cy="p.y" r="4" />
      <template v-if="p.label">
        <text :x="p.x" :y="p.y - 10" class="waarde">{{ toonTijd(p.ronde) }}</text>
        <text :x="p.x" :y="H - 6">{{ p.meter }} m</text>
      </template>
    </g>
  </svg>
</template>

<style scoped>
svg { width: 100%; max-width: 34rem; background: var(--vlak); border-radius: var(--straal); }
polyline { fill: none; stroke: var(--accent-tekst); stroke-width: 3; stroke-linejoin: round; }
circle { fill: var(--accent-tekst); }
text { fill: var(--zacht); font-size: 11px; text-anchor: middle; }
.waarde { fill: var(--tekst); font-weight: 700; }
</style>
