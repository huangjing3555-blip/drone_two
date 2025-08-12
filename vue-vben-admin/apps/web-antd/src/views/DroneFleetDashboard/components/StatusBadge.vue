<template>
  <Badge :variant="variant" class="flex items-center justify-center w-[80px]">
    <component :is="icon" v-if="icon" class="h-3 w-3 mr-1" />
    {{ status }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { AlertTriangle, Truck, Wifi } from 'lucide-vue-next'
import Badge from './ui/Badge.vue'

// 定义组件属性
interface Props {
  status: string
}

const props = defineProps<Props>()

// 根据状态确定样式和图标
const variant = computed(() => {
  switch (props.status) {
    case '离线': return 'outline'
    case '警告': return 'destructive'
    case '运输中': return 'secondary'
    case '在线': return 'success'
    default: return 'default'
  }
})

const icon = computed(() => {
  switch (props.status) {
    case '离线': return null
    case '警告': return AlertTriangle
    case '运输中': return Truck
    case '在线': return Wifi
    default: return null
  }
})
</script> 