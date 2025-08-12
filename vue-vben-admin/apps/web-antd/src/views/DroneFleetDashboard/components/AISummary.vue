<template>
  <Sheet :open="open" @update:open="$emit('update:open', $event)">
    <SheetContent class="w-full sm:max-w-lg md:max-w-2xl flex flex-col">
      <SheetHeader class="pr-8">
        <SheetTitle class="flex items-center gap-2 text-2xl">
          <Bot class="text-primary" />
          AI 驱动的事件分析
        </SheetTitle>
        <SheetDescription>
          由 AI 生成的针对已发现事件的摘要和建议措施。
        </SheetDescription>
      </SheetHeader>
      
      <div class="flex-grow overflow-y-auto p-1 pr-4">
        <div class="space-y-6">
          <div>
            <h3 class="flex items-center gap-2 font-semibold mb-2">
              <FileText :size="20" class="text-muted-foreground" />
              事件摘要
            </h3>
            <div v-if="loading" class="space-y-2">
              <Skeleton class="h-4 w-full" />
              <Skeleton class="h-4 w-4/5" />
              <Skeleton class="h-4 w-2/3" />
            </div>
            <p v-else-if="error" class="text-destructive">{{ error }}</p>
            <p v-else-if="result" class="text-muted-foreground bg-secondary p-4 rounded-lg">
              {{ result.summary }}
            </p>
          </div>

          <div>
            <h3 class="flex items-center gap-2 font-semibold mb-2">
              <ListChecks :size="20" class="text-muted-foreground" />
              建议措施
            </h3>
            <div v-if="loading" class="space-y-2">
              <Skeleton class="h-8 w-full" />
              <Skeleton class="h-8 w-full" />
              <Skeleton class="h-8 w-full" />
            </div>
            <p v-else-if="error" class="text-destructive">无法加载建议。</p>
            <ul v-else-if="result" class="space-y-2">
              <li v-for="(rec, index) in result.recommendations" :key="index" class="flex items-start gap-3">
                <Badge variant="outline" class="mt-1 shrink-0">{{ index + 1 }}</Badge>
                <p class="text-muted-foreground">{{ rec }}</p>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <SheetFooter>
        <Button variant="outline" @click="$emit('update:open', false)">关闭</Button>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Bot, FileText, ListChecks } from 'lucide-vue-next'
import type { AISummaryResult } from '../types/index'

// 导入UI组件
import Sheet from './ui/Sheet.vue'
import SheetContent from './ui/SheetContent.vue'
import SheetHeader from './ui/SheetHeader.vue'
import SheetTitle from './ui/SheetTitle.vue'
import SheetDescription from './ui/SheetDescription.vue'
import SheetFooter from './ui/SheetFooter.vue'
import Button from './ui/Button.vue'
import Badge from './ui/Badge.vue'
import Skeleton from './ui/Skeleton.vue'

// 定义组件属性
interface Props {
  open: boolean
  incidentReport: string
}

// 定义事件
interface Emits {
  (e: 'update:open', value: boolean): void
}

const props = defineProps<Props>()
defineEmits<Emits>()

// 响应式状态
const loading = ref(false)
const result = ref<AISummaryResult | null>(null)
const error = ref<string | null>(null)

// 模拟AI摘要功能
const generateAISummary = async (report: string): Promise<AISummaryResult> => {
  // 模拟API调用延迟
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // 模拟AI分析结果
  return {
    summary: `根据事件报告分析，无人机在执行任务时发生了航线偏离事件。偏离距离约25米，发生在开阔区域。飞行员在45秒后手动纠正了航线，未造成进一步损失。天气条件良好，无其他异常情况。`,
    recommendations: [
      '建议对飞行员进行额外的航线保持培训',
      '检查无人机的自动导航系统是否正常工作',
      '考虑在开阔区域增加更多的导航检查点',
      '建立更严格的偏离警报响应机制'
    ]
  }
}

// 监听打开状态变化
watch(() => props.open, async (newOpen) => {
  if (newOpen && props.incidentReport) {
    loading.value = true
    result.value = null
    error.value = null
    
    try {
      result.value = await generateAISummary(props.incidentReport)
    } catch (err) {
      console.error("AI 摘要错误:", err)
      error.value = "生成 AI 摘要失败。请再试一次。"
    } finally {
      loading.value = false
    }
  }
}, { immediate: true })
</script> 