<template>
  <div class="w-full h-full" ref="chartContainer">
    <!-- 调试信息 -->
    <div v-if="debug" class="text-xs text-gray-500 mb-2">
      数据长度: {{ data.length }}, 总数量: {{ totalCount }}
    </div>
    
    <v-chart 
      :option="chartOption" 
      :style="{ height: `${height}px` }"
      autoresize
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePreferences } from '@vben/preferences'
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

// 获取主题状态
const { isDark } = usePreferences()

// 动画状态
const animationProgress = ref(0)
const isAnimating = ref(false)

// 丰富多彩但舒适的配色方案
const colorPalette = [
  '#FF6B6B', // 珊瑚红
  '#4ECDC4', // 青绿色
  '#45B7D1', // 天蓝色
  '#96CEB4', // 薄荷绿
  '#FFEAA7', // 柠檬黄
  '#DDA0DD', // 梅红色
  '#98D8C8', // 海绿色
  '#F7DC6F', // 金黄色
  '#BB8FCE', // 淡紫色
  '#85C1E9', // 浅蓝色
  '#F8C471', // 橙色
  '#82E0AA', // 浅绿色
]

// 暗色主题配色方案
const darkColorPalette = [
  '#FF6B6B', // 珊瑚红
  '#4ECDC4', // 青绿色
  '#45B7D1', // 天蓝色
  '#96CEB4', // 薄荷绿
  '#FFEAA7', // 柠檬黄
  '#DDA0DD', // 梅红色
  '#98D8C8', // 海绿色
  '#F7DC6F', // 金黄色
  '#BB8FCE', // 淡紫色
  '#85C1E9', // 浅蓝色
  '#F8C471', // 橙色
  '#82E0AA', // 浅绿色
]

// 计算总数量
const totalCount = computed(() => {
  return props.data.reduce((sum, item) => sum + item.count, 0)
})

// 动画数据计算
const animatedData = computed(() => {
  return props.data.map((item, index) => ({
    name: item.type,
    value: Math.floor(item.count * animationProgress.value),
    itemStyle: {
      color: (isDark.value ? darkColorPalette : colorPalette)[index % 12]
    }
  }))
})

// 计算图表选项
const chartOption = computed(() => {
  // 使用动画数据
  const seriesData = animatedData.value

  return {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        const percentage = ((params.value / totalCount.value) * 100).toFixed(1)
        return `${params.name}<br/>数量: ${params.value}<br/>占比: ${percentage}%`
      },
      backgroundColor: isDark.value ? 'rgba(30, 30, 30, 0.95)' : 'rgba(255, 255, 255, 0.95)',
      borderColor: isDark.value ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
      borderWidth: 1,
      textStyle: {
        color: isDark.value ? '#fff' : '#333'
      }
    },
    legend: {
      orient: 'horizontal',
      bottom: '5%',
      left: 'center',
      textStyle: {
        fontSize: 12,
        color: isDark.value ? '#ccc' : '#666'
      },
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 8
    },
    series: [
      {
        type: 'pie',
        radius: ['30%', '65%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        startAngle: isAnimating.value ? 90 + (animationProgress.value * 360) : 0, // 动态旋转角度
        roseType: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: isDark.value ? '#374151' : '#fff',
          borderWidth: 2,
          // 添加缩放动画效果
          scale: isAnimating.value ? 0.8 + (animationProgress.value * 0.2) : 1
        },
        label: {
          show: true,
          position: 'outside',
          formatter: (params: any) => {
            const percentage = ((params.value / totalCount.value) * 100).toFixed(1)
            // 如果百分比小于5%，只显示数值，避免标签重叠
            if (percentage < 5) {
              return `${params.value}`
            }
            return `${params.name}\n${params.value} (${percentage}%)`
          },
          fontSize: 10,
          fontWeight: 'bold',
          color: isDark.value ? '#fff' : '#333',
          backgroundColor: isDark.value ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.95)',
          borderRadius: 4,
          padding: [3, 5],
          borderColor: isDark.value ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
          borderWidth: 1,
          rich: {
            name: {
              fontSize: 10,
              fontWeight: 'bold',
              color: isDark.value ? '#fff' : '#333'
            },
            value: {
              fontSize: 9,
              color: isDark.value ? '#ccc' : '#666'
            }
          }
        },
        labelLine: {
          show: true,
          length: 12,
          length2: 8,
          lineStyle: {
            color: isDark.value ? '#666' : '#999',
            width: 1,
            type: 'solid'
          }
        },
                  emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
              color: isDark.value ? '#fff' : '#333'
            },
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: isDark.value ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)'
            }
          },
        data: seriesData
      }
    ],
    // 添加动画效果
    animation: isAnimating.value,
    animationDuration: isAnimating.value ? 2000 : 0,
    animationEasing: 'cubicOut',
    animationDelay: (idx: number) => idx * 100 // 每个扇形延迟100ms出现
  }
})

// 动画控制函数
const startAnimation = () => {
  if (isAnimating.value) return
  
  isAnimating.value = true
  animationProgress.value = 0
  
  const startTime = Date.now()
  const duration = 2000 // 2秒动画
  
  const animate = () => {
    const elapsed = Date.now() - startTime
    const progress = Math.min(elapsed / duration, 1)
    
    // 使用缓动函数让动画更自然
    const easeOutQuart = 1 - Math.pow(1 - progress, 4)
    animationProgress.value = easeOutQuart
    
    if (progress < 1) {
      requestAnimationFrame(animate)
    } else {
      animationProgress.value = 1
      isAnimating.value = false
    }
  }
  
  animate()
}

// 监听数据变化，触发动画
watch(() => props.data, () => {
  // 延迟一点时间确保组件完全渲染
  setTimeout(() => {
    startAnimation()
  }, 100)
}, { deep: true, immediate: true })

// 组件挂载时启动动画
import { onMounted } from 'vue'
onMounted(() => {
  setTimeout(() => {
    startAnimation()
  }, 200)
})
</script>

<style scoped>
/* 确保图表容器样式 */
.w-full {
  width: 100%;
}

.h-full {
  height: 100%;
}
</style>
