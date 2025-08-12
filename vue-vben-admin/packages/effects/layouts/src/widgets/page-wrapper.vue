<template>
  <div class="page-wrapper">
    <div class="page-header">
      <h1 class="page-title">{{ title }}</h1>
      <p v-if="content" class="page-content">{{ content }}</p>
    </div>
    <div class="page-body">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title?: string;
  content?: string;
}

defineProps<Props>();
</script>

<style scoped>
.page-wrapper {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: var(--foreground);
}

.page-content {
  font-size: 14px;
  color: var(--muted-foreground);
  margin: 0;
}

.page-body {
  min-height: 400px;
}
</style>


