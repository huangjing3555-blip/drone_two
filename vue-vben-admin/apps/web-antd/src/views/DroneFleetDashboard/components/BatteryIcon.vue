<template>
  <component
    :is="batteryComponent"
    :class="batteryClass"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { BatteryFull, BatteryLow, BatteryMedium } from 'lucide-vue-next'

// 定义组件属性
interface Props {
  level: number
}

const props = defineProps<Props>()

// 根据电量级别选择图标和样式
const batteryComponent = computed(() => {
  if (props.level === 0) return BatteryFull
  if (props.level < 20) return BatteryLow
  if (props.level < 60) return BatteryMedium
  return BatteryFull
})

const batteryClass = computed(() => {
  if (props.level === 0) return 'text-slate-400'
  if (props.level < 20) return 'text-red-600'
  if (props.level < 60) return 'text-orange-500'
  return 'text-green-500'
})
</script> 