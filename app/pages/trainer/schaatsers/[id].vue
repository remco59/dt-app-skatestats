<script setup lang="ts">
const id = Number(useRoute().params.id)
</script>

<template>
  <DashboardTrainer :gekozen="id" />
</template>
