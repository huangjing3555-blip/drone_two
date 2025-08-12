<template>
  <div class="w-full h-full flex justify-center items-center" ref="chartContainer">
         <svg :width="chartWidth" :height="height" class="w-full max-w-full">
      
             <!-- Y轴标签 -->
       <g v-for="(tick, index) in yTicks" :key="`y-${index}`">
                                                                                                                                                 <text
               :x="12"
               :y="height - margin.bottom - tick * yScale"
               class="text-sm text-slate-500"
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
           stroke="#f1f5f9"
           stroke-width="1"
         />
      </g>
      
      <!-- 柱状图 -->
      <g v-for="(item, index) in data" :key="`bar-${index}`">
                                                                       <rect
             :x="margin.left + index * barWidth + barWidth * 0.25"
             :y="height - margin.bottom - item.count * yScale"
             :width="barWidth * 0.5"
             :height="item.count * yScale"
             fill="#64748b"
             rx="3"
           />
                                                                                                                                                                                                                                                                                               <text
               :x="margin.left + index * barWidth + barWidth * 0.5"
               :y="height - margin.bottom - item.count * yScale - 6"
               class="text-sm font-medium text-slate-700"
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
              class="text-sm text-slate-500"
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
import { computed, ref, onMounted, onUnmounted, nextTick } from 'vue'
import type { AlertTrend } from '../types'

// 定义组件属性
interface Props {
  data: AlertTrend[]
  height?: number
}

const props = withDefaults(defineProps<Props>(), {
  height: 120
})

// 响应式引用
const chartContainer = ref<HTMLElement>()

// 图表配置
const margin = {
  top: 16,
  right: 16,
  bottom: 25,
  left: 25
}

// 计算图表尺寸
const chartWidth = computed(() => {
  if (!chartContainer.value) return 400
  // 使用容器的完整宽度，让图表更好地适应不同屏幕尺寸
  return chartContainer.value.clientWidth
})

const chartHeight = computed(() => props.height - margin.top - margin.bottom)

// 计算柱状图宽度
const barWidth = computed(() => chartWidth.value / props.data.length)

// 计算Y轴比例
const maxValue = computed(() => Math.max(...props.data.map(d => d.count)))
const yScale = computed(() => chartHeight.value / maxValue.value)

// 计算Y轴刻度
const yTicks = computed(() => {
  const ticks = []
  const step = Math.ceil(maxValue.value / 4)
  for (let i = 0; i <= maxValue.value; i += step) {
    ticks.push(i)
  }
  return ticks
})

// 监听窗口大小变化
const handleResize = () => {
  // 触发重新计算 - Vue 的响应式系统会自动处理
  // 强制重新计算图表尺寸
  nextTick(() => {
    // 触发响应式更新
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