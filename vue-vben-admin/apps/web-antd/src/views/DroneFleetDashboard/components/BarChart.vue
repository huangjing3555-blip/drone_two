<template>
  <div class="w-full h-full flex flex-col justify-center items-center" ref="chartContainer">
    <!-- 调试信息 -->
    <div v-if="debug" class="text-xs text-gray-500 mb-2">
      数据长度: {{ data.length }}, 最大值: {{ maxValue }}, 图表宽度: {{ chartWidth }}, 柱宽: {{ barWidth }}
    </div>
    
    <svg :width="chartWidth" :height="height" class="w-full max-w-full">
      <!-- Y轴标签 -->
      <g v-for="(tick, index) in yTicks" :key="`y-${index}`">
        <text
          :x="12"
          :y="height - margin.bottom - tick * yScale"
          class="text-sm text-muted-foreground"
          text-anchor="end"
          dominant-baseline="middle"
        >
          {{ tick }}
        </text>
        <line
          :x1="margin.left + 5"
          :y1="height - margin.bottom - tick * yScale"
          :x2="chartWidth - margin.right"
          :y2="height - margin.bottom - tick * yScale"
          stroke="#e5e7eb"
          stroke-width="1"
        />
      </g>
      
      <!-- 柱状图 -->
      <g v-for="(item, index) in data" :key="`bar-${index}`">
        <rect
          :x="margin.left + index * barWidth + barWidth * 0.1"
          :y="height - margin.bottom - item.count * yScale"
          :width="barWidth * 0.8"
          :height="Math.max(item.count * yScale, 1)"
          fill="#4aa8c2"
          rx="3"
        />
        <text
          :x="margin.left + index * barWidth + barWidth * 0.5"
          :y="height - margin.bottom - item.count * yScale - 6"
          class="text-sm font-medium"
          text-anchor="middle"
          dominant-baseline="middle"
        >
          {{ item.count }}
        </text>
      </g>
      
      <!-- X轴标签 -->
      <g v-for="(item, index) in data" :key="`x-${index}`">
        <text
          :x="margin.left + index * barWidth + barWidth * 0.5"
          :y="height - margin.bottom + 10"
          class="text-sm text-muted-foreground"
          text-anchor="middle"
          dominant-baseline="middle"
        >
          {{ item.type }}
        </text>
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import type { AlertTrend } from '../types'

// 定义组件属性
interface Props {
  data: AlertTrend[]
  height?: number
  debug?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  height: 200,
  debug: false
})

// 响应式引用
const chartContainer = ref<HTMLElement>()

// 图表配置 - 优化边距设置
const margin = {
  top: 10,
  right: 10,
  bottom: 35,
  left: 35
}

// 计算图表尺寸
const chartWidth = computed(() => {
  if (!chartContainer.value) return 400
  return chartContainer.value.clientWidth
})

const chartHeight = computed(() => props.height - margin.top - margin.bottom)

// 计算柱状图宽度 - 确保有足够空间显示所有数据
const barWidth = computed(() => {
  if (props.data.length === 0) return 40
  const availableWidth = chartWidth.value - margin.left - margin.right
  return Math.max(availableWidth / props.data.length, 30) // 最小宽度30px
})

// 计算Y轴比例 - 优化最大值计算
const maxValue = computed(() => {
  if (props.data.length === 0) return 10
  const max = Math.max(...props.data.map(d => d.count))
  // 确保Y轴有合理的最大值，避免数据太小导致刻度不合理
  return Math.max(max, 10)
})

const yScale = computed(() => {
  if (maxValue.value === 0) return 1
  const scale = chartHeight.value / maxValue.value
  return Math.max(scale, 1) // 确保最小比例
})

// 计算Y轴刻度 - 优化刻度计算
const yTicks = computed(() => {
  const ticks = []
  const max = maxValue.value
  
  if (max <= 0) {
    ticks.push(0)
    return ticks
  }
  
  const step = Math.ceil(max / 4)
  
  // 确保至少显示0和最大值
  for (let i = 0; i <= max; i += step) {
    ticks.push(i)
  }
  
  // 如果没有刻度，至少显示0和最大值
  if (ticks.length === 0) {
    ticks.push(0, max)
  }
  
  return ticks
})

// 监听数据变化
watch(() => props.data, (newData) => {
  console.log('BarChart data changed:', newData)
  nextTick(() => {
    handleResize()
  })
}, { deep: true, immediate: true })

// 监听窗口大小变化
const handleResize = () => {
  nextTick(() => {
    // 触发响应式更新
    console.log('BarChart resize - data length:', props.data.length)
    console.log('BarChart resize - chartWidth:', chartWidth.value)
    console.log('BarChart resize - barWidth:', barWidth.value)
    console.log('BarChart data:', props.data)
  })
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  // 初始触发一次计算
  setTimeout(() => {
    handleResize()
  }, 100)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script> 