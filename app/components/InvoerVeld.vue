<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ label: string, fout?: string }>()
const waarde = defineModel<string>()
const id = useId()
</script>

<template>
  <div class="veld">
    <label :for="id">{{ label }}</label>
    <input :id="id" v-model="waarde" v-bind="$attrs" :aria-invalid="!!fout" :aria-describedby="fout ? `${id}-fout` : undefined">
    <p v-if="fout" :id="`${id}-fout`" class="fout">{{ fout }}</p>
  </div>
</template>

<style scoped>
.veld { display: flex; flex-direction: column; gap: .3rem; }
label { font-weight: 600; font-size: .9rem; }
input { width: 100%; padding: .7rem .8rem; border: 2px solid var(--rand); border-radius: var(--straal); background: var(--achtergrond); }
input[aria-invalid='true'] { border-color: var(--fout); }
</style>
