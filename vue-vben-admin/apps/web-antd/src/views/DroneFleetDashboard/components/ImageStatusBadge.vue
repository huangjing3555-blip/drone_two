<template>
  <Badge :variant="variant" class="flex items-center justify-center gap-1 w-[90px]">
    <component :is="icon" v-if="icon" :size="14" />
    {{ status }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { FileCheck2, FileX2, FileClock } from 'lucide-vue-next'
import Badge from './ui/Badge.vue'

// 定义组件属性
interface Props {
  status: string
}

const props = defineProps<Props>()

// 根据状态确定样式和图标
const variant = computed(() => {
  switch (props.status) {
    case '成功': return 'success'
    case '失败': return 'destructive'
    case '待处理': return 'outline'
    default: return 'secondary'
  }
})

const icon = computed(() => {
  switch (props.status) {
    case '成功': return FileCheck2
    case '失败': return FileX2
    case '待处理': return FileClock
    default: return null
  }
})
</script> 