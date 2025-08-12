<template>
  <tr
    :class="[
      'border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted',
      $attrs.class
    ]"
    @click="$emit('click', $event)"
  >
    <slot />
  </tr>
</template>

<script setup lang="ts">
// 定义事件
interface Emits {
  (e: 'click', event: MouseEvent): void
}

defineEmits<Emits>()
</script> 