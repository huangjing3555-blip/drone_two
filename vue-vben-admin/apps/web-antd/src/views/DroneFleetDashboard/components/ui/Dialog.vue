<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
      @click="handleBackdropClick"
    >
      <div 
        class="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg"
        @click.stop
      >
        <slot />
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

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 处理背景点击
const handleBackdropClick = (event: Event) => {
  // 只有当点击的是背景本身时才关闭对话框
  if (event.target === event.currentTarget) {
    emit('update:open', false)
  }
}
</script> 