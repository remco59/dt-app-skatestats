<script setup lang="ts">
// Voorlopig dashboard; de echte dashboards (schermen 2, 3 en 8a) volgen.
const { user } = useUserSession()
</script>

<template>
  <div class="stapel">
    <h1>{{ user?.rol === 'supporter' ? 'Mijn favorieten' : 'Dashboard' }}</h1>
    <p v-if="user">Hoi {{ user.voornaam }}. Dit scherm wordt hierna gebouwd.</p>
  </div>
</template>
