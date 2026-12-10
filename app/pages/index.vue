<script setup lang="ts">
const { user } = useUserSession()
</script>

<template>
  <DashboardSchaatser v-if="user?.rol === 'schaatser'" />
  <DashboardTrainer v-else-if="user?.rol === 'trainer'" />
  <DashboardSupporter v-else />
</template>
