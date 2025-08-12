<template>
  <Dialog :open="open" @update:open="$emit('update:open', $event)">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>
          <slot name="title" />
        </DialogTitle>
        <DialogDescription>
          <slot name="description" />
        </DialogDescription>
      </DialogHeader>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
        <slot name="actions" />
      </div>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import Dialog from './Dialog.vue'
import DialogContent from './DialogContent.vue'
import DialogHeader from './DialogHeader.vue'
import DialogTitle from './DialogTitle.vue'
import DialogDescription from './DialogDescription.vue'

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