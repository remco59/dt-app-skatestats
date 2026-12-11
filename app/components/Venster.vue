<script setup lang="ts">
// Formulieren openen in een venster (K54). Op een telefoon vult het venster het scherm.
defineProps<{ titel: string }>()
const emit = defineEmits<{ sluit: [] }>()
const venster = useTemplateRef('venster')
const id = useId()
onMounted(() => venster.value?.showModal())
</script>

<template>
  <dialog ref="venster" :aria-labelledby="id" @close="emit('sluit')">
    <header>
      <h2 :id="id">{{ titel }}</h2>
      <button type="button" aria-label="Sluiten" @click="venster?.close()">×</button>
    </header>
    <div class="inhoud"><slot /></div>
  </dialog>
</template>

<style scoped>
dialog { width: min(34rem, calc(100vw - 2rem)); max-height: calc(100dvh - 3rem); padding: 0; border: 0; border-radius: 14px; background: var(--achtergrond); color: var(--tekst); overflow-y: auto; }
dialog::backdrop { background: rgb(0 0 0 / .6); }
header { position: sticky; top: 0; z-index: 1; display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; background: var(--achtergrond); border-bottom: 4px solid var(--accent); }
header button { width: 2.5rem; height: 2.5rem; border: 0; background: none; font-size: 1.7rem; line-height: 1; cursor: pointer; }
.inhoud { padding: 1.25rem; container-type: inline-size; }
@media (max-width: 40rem) { dialog { width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; border-radius: 0; } }
</style>
