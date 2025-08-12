<template>
  <label
    :class="[
      'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
      $attrs.class
    ]"
  >
    <slot />
  </label>
</template>

<script setup lang="ts">
// Label组件 - 标签
</script> 