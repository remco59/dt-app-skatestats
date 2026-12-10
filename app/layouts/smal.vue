<template>
  <main class="smal">
    <p class="merk">Skate<span>Stats</span></p>
    <slot />
  </main>
</template>

<style scoped>
.smal { max-width: 26rem; margin: 0 auto; padding: clamp(2rem, 10vh, 6rem) 1.25rem 3rem; display: flex; flex-direction: column; gap: 1.5rem; }
.merk { font-size: 1.9rem; font-style: normal; padding-bottom: .9rem; border-bottom: 6px solid var(--accent); }
.merk span { color: var(--accent-tekst); }
</style>
