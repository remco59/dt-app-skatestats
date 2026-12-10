<script setup lang="ts">
const { user } = useUserSession()
</script>

<template>
  <DashboardSchaatser v-if="user?.rol === 'schaatser'" />
  <DashboardTrainer v-else-if="user?.rol === 'trainer'" />
  <div v-else class="stapel">
    <!-- Het dashboard van de supporter (8a) volgt. -->
    <h1>Mijn favorieten</h1>
    <p v-if="user">Hoi {{ user.voornaam }}. Dit scherm wordt hierna gebouwd.</p>
  </div>
</template>
