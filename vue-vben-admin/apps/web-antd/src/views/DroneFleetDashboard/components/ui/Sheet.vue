<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
      @click="$emit('update:open', false)"
    >
      <div class="fixed right-0 top-0 z-50 h-full w-full border-l bg-background shadow-lg transition-transform sm:max-w-lg">
        <div class="flex h-full flex-col">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
// 定义组件属性
interface Props {
  open: boolean
}

// 定义事件
interface Emits {
  (e: 'update:open', value: boolean): void
}

defineProps<Props>()
defineEmits<Emits>()
</script> 