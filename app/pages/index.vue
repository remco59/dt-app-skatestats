<script setup lang="ts">
const { user } = useUserSession()
</script>

<template>
  <DashboardSchaatser v-if="user?.rol === 'schaatser'" />
  <div v-else class="stapel">
    <!-- De dashboards van trainer (3, D1) en supporter (8a) volgen. -->
    <h1>{{ user?.rol === 'supporter' ? 'Mijn favorieten' : 'Dashboard' }}</h1>
    <p v-if="user">Hoi {{ user.voornaam }}. Dit scherm wordt hierna gebouwd.</p>
  </div>
</template>
