<template>
  <div
    v-if="open"
    :class="[
      'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all',
      variantClasses[variant]
    ]"
  >
    <div class="grid gap-1">
      <div v-if="title" class="text-sm font-semibold">
        {{ title }}
      </div>
      <div v-if="description" class="text-sm opacity-90">
        {{ description }}
      </div>
    </div>
    <button
      class="rounded-md text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100"
      @click="$emit('close')"
    >
      <X class="h-4 w-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next'

// 定义组件属性
interface Props {
  open?: boolean
  title?: string
  description?: string
  variant?: 'default' | 'destructive'
}

// 定义事件
interface Emits {
  (e: 'close'): void
}

const props = withDefaults(defineProps<Props>(), {
  open: true,
  variant: 'default'
})

defineEmits<Emits>()

// 样式类映射
const variantClasses = {
  default: 'bg-background border',
  destructive: 'destructive border-destructive bg-destructive text-destructive-foreground'
}
</script> 