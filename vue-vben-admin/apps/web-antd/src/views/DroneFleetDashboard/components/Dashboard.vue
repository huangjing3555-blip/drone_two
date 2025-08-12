<template>
     <!-- 主仪表板容器 -->
   <div class="flex flex-col w-full h-screen bg-background overflow-auto">
     

                         <!-- 主要内容区域 -->
             <main class="flex-1 p-2 md:p-3 flex flex-col gap-2 h-full">
                                                                                                                   <!-- 统计卡片区域 -->
            <div class="bg-white/60 dark:bg-slate-800/60 rounded-lg p-3 mb-4 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
              <div class="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 h-auto min-h-[80px]">
                     <Card class="bg-blue-100 dark:bg-blue-900/40 flex flex-col">
                           <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-1 px-3 pt-2">
                <CardTitle class="text-sm font-medium text-blue-900 dark:text-blue-100">总无人机</CardTitle>
                                <Package class="h-3 w-3 text-blue-800 dark:text-blue-200" />
              </CardHeader>
              <CardContent class="px-3 pb-2 pt-1 flex-1 flex flex-col justify-center">
                                <div class="text-lg font-bold text-blue-900 dark:text-blue-100">{{ drones?.length || 0 }}</div>
                <p class="text-xs text-blue-700 dark:text-blue-300">机队中的无人机总数</p>
              </CardContent>
           </Card>
                     <Card class="bg-green-100 dark:bg-green-900/40 flex flex-col">
                           <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-1 px-3 pt-2">
                <CardTitle class="text-sm font-medium text-green-900 dark:text-green-100">在线无人机</CardTitle>
                                <Wifi class="h-3 w-3 text-green-800 dark:text-green-200" />
              </CardHeader>
              <CardContent class="px-3 pb-2 pt-1 flex-1 flex flex-col justify-center">
                                <div class="text-lg font-bold text-green-900 dark:text-green-100">{{ onlineDrones.length }}</div>
                <p class="text-xs text-green-700 dark:text-green-300">当前在线并可操作</p>
              </CardContent>
           </Card>
                     <Card class="bg-amber-100 dark:bg-amber-900/40 flex flex-col">
                           <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-1 px-3 pt-2">
                <CardTitle class="text-sm font-medium text-amber-900 dark:text-amber-100">进行中任务</CardTitle>
                                <Truck class="h-3 w-3 text-amber-800 dark:text-amber-200" />
              </CardHeader>
              <CardContent class="px-3 pb-2 pt-1 flex-1 flex flex-col justify-center">
                                <div class="text-lg font-bold text-amber-900 dark:text-amber-100">{{ activeTasks.length }}</div>
                <p class="text-xs text-amber-700 dark:text-amber-300">正在执行的任务数量</p>
              </CardContent>
           </Card>
                     <Card class="bg-red-100 dark:bg-red-900/40 flex flex-col">
                           <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-1 px-3 pt-2">
                <CardTitle class="text-sm font-medium text-red-900 dark:text-red-100">活跃警报</CardTitle>
                                <AlertTriangle class="h-3 w-3 text-red-800 dark:text-red-200" />
              </CardHeader>
              <CardContent class="px-3 pb-2 pt-1 flex-1 flex flex-col justify-center">
                                <div class="text-lg font-bold text-red-900 dark:text-red-100">{{ totalAlerts }}</div>
                <p class="text-xs text-red-700 dark:text-red-300">需要关注的事件总数</p>
              </CardContent>
           </Card>
        </div>
      </div>

      <!-- 主要内容网格 -->
      <div class="grid gap-2 grid-cols-1 lg:grid-cols-2 flex-1 min-h-[calc(100vh-12vh-1rem)]">
                                         <!-- 左侧列 -->
             <div class="space-y-2 flex flex-col">
                                                                                                                                                                                                                                                                         <!-- 事件日志卡片 -->
                             <Card ref="eventLogRef" class="h-[calc(40vh-1vh)] min-h-[200px] flex flex-col" :class="{ 'ring-2 ring-red-500 ring-opacity-50': isEventLogHighlighted }">
                                                                                                                  <CardHeader class="pb-3">
                   <CardTitle class="text-base">事件日志</CardTitle>
                   <CardDescription class="text-sm">最近的警告和系统事件。</CardDescription>
                 </CardHeader>
                                                                                                           <CardContent class="flex-1 p-3 overflow-hidden">
                                 <div class="h-full overflow-y-auto">
                   <Table style="table-layout: fixed" class="text-sm">
                     <TableHeader>
                       <TableRow class="h-7 bg-slate-50 dark:bg-slate-800/60">
                         <TableHead class="w-[25%] text-sm bg-slate-100 dark:bg-slate-700/80">类型</TableHead>
                         <TableHead class="w-[20%] text-sm bg-slate-100 dark:bg-slate-700/80">无人机ID</TableHead>
                         <TableHead class="w-[20%] text-sm bg-slate-100 dark:bg-slate-700/80">时间</TableHead>
                         <TableHead class="text-sm bg-slate-100 dark:bg-slate-700/80">详情</TableHead>
                       </TableRow>
                     </TableHeader>
                   <TableBody>
                     <TableRow
                       v-for="(event, i) in eventLogData"
                       :key="i"
                       @click="handleEventClick(event)"
                                                                                                                                                                                               class="cursor-pointer hover:bg-muted/60 h-6"
                     >
                                                                                               <TableCell class="text-sm py-1">
                           <Badge :variant="event.type === '偏离警报' || event.type === '飞行员无响应' || event.type === '低电量' ? 'destructive' : 'outline'" class="text-sm">
                             <AlertTriangle class="h-2 w-2 mr-1" />
                             {{ event.type }}
                           </Badge>
                         </TableCell>
                         <TableCell class="text-sm py-1">{{ event.droneId }}</TableCell>
                         <TableCell class="text-sm py-1">{{ event.time }}</TableCell>
                         <TableCell class="text-sm py-1">{{ event.details }}</TableCell>
                     </TableRow>
                   </TableBody>
                 </Table>
               </div>
             </CardContent>
          </Card>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               <!-- 无人机机队状态卡片 -->
                    <Card class="h-[calc(40vh-1vh)] min-h-[200px] flex flex-col">
                                                                                   <CardHeader class="pb-3">
                  <div class="flex justify-between items-start">
                    <div>
                      <CardTitle class="text-base">无人机机队状态</CardTitle>
                      <CardDescription class="text-sm">每架无人机状况概览。</CardDescription>
                    </div>
                    <Button @click="router.push('/task-management')" variant="outline" size="sm" class="bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 border-blue-200 dark:border-blue-700">
                      <PlusCircle class="mr-1 h-2 w-2" />
                      任务管理
                    </Button>
                  </div>
                </CardHeader>
                                                                                                               <CardContent class="flex-1 p-3 overflow-hidden">
                                     <div class="h-full overflow-y-auto">
                     <Table style="table-layout: fixed" class="text-sm">
                       <TableHeader>
                         <TableRow class="h-7 bg-slate-50 dark:bg-slate-800/60">
                           <TableHead class="w-[25%] text-sm bg-slate-100 dark:bg-slate-700/80">ID</TableHead>
                           <TableHead class="w-[30%] text-sm bg-slate-100 dark:bg-slate-700/80">电量</TableHead>
                           <TableHead class="text-sm bg-slate-100 dark:bg-slate-700/80">飞行员</TableHead>
                           <TableHead class="w-[90px] text-center text-sm bg-slate-100 dark:bg-slate-700/80">状态</TableHead>
                         </TableRow>
                       </TableHeader>
                    <TableBody>
                      <TableRow
                        v-for="drone in drones"
                        :key="drone.id"
                        @click="setSelectedDrone(drone)"
                                                                                                                                                                                                       :class="`cursor-pointer h-6 ${selectedDrone?.id === drone.id ? 'bg-muted/60' : ''}`"
                      >
                                                                                                   <TableCell class="font-medium text-sm py-1">{{ drone.id }}</TableCell>
                          <TableCell class="flex items-center gap-1 text-sm py-1">
                            <BatteryIcon :level="drone.battery" />
                            {{ drone.battery > 0 ? `${drone.battery}%` : '不适用' }}
                          </TableCell>
                          <TableCell class="text-sm py-1">
                            <div class="flex items-center gap-1">
                              <Wifi v-if="drone.responsive" :size="12" class="text-green-500" />
                              <WifiOff v-else :size="12" class="text-red-600" />
                              {{ drone.pilot }}
                            </div>
                          </TableCell>
                          <TableCell class="text-center py-1">
                          <StatusBadge :status="drone.status" />
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
          </Card>
        </div>

                                                                                                                                                                                                                                                                                               <!-- 右侧列 -->
             <div class="space-y-2 flex flex-col">
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 <!-- 警报趋势图表卡片 -->
                     <Card class="h-[calc(25vh-0.5vh)] min-h-[150px] flex flex-col">
                                                                                   <CardHeader class="pb-3">
                  <CardTitle class="text-base">警报趋势</CardTitle>
                  <CardDescription class="text-sm">聚合的警报数据。</CardDescription>
                </CardHeader>
                                                                                                               <CardContent class="flex-1 p-3 overflow-hidden">
                  <div class="h-full w-full">
                    <BarChart :data="alertTrendsData" />
                  </div>
                </CardContent>
           </Card>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               <!-- 图像传输状态卡片 -->
                    <Card ref="imageTransferRef" class="h-[calc(55vh-1vh)] min-h-[250px] flex flex-col">
                                                                                   <CardHeader class="pb-3">
                  <CardTitle class="text-base">图像传输状态</CardTitle>
                  <CardDescription class="text-sm">最近图像传输任务的状态。</CardDescription>
                </CardHeader>
                                                                                                                                                                                                                              <CardContent class="flex-1 p-3 overflow-hidden">
                                     <div class="h-full flex flex-col">
                                       <div class="flex-1 overflow-y-auto min-h-0">
                     <Table style="table-layout: fixed" class="text-sm">
                     <TableHeader>
                                             <TableRow class="h-7 bg-slate-50 dark:bg-slate-800/60">
                         <TableHead class="w-[18%] text-sm bg-slate-100 dark:bg-slate-700/80">无人机ID</TableHead>
                         <TableHead class="w-[27%] text-sm bg-slate-100 dark:bg-slate-700/80">任务</TableHead>
                         <TableHead class="w-[20%] text-sm bg-slate-100 dark:bg-slate-700/80">更新时间</TableHead>
                         <TableHead class="w-[100px] text-center text-sm bg-slate-100 dark:bg-slate-700/80">状态</TableHead>
                         <TableHead class="w-[130px] text-center text-sm bg-slate-100 dark:bg-slate-700/80">操作</TableHead>
                       </TableRow>
                     </TableHeader>
                  <TableBody>
                    <TableRow
                      v-for="drone in paginatedImageDrones"
                      :key="drone.id"
                                                                                                                                                                                        :class="`h-6 ${selectedDrone?.id === drone.id ? 'bg-muted/60' : ''}`"
                    >
                                                                                            <TableCell class="text-sm py-1">{{ drone.id }}</TableCell>
                        <TableCell class="text-sm py-1">{{ drone.mission }}</TableCell>
                        <TableCell class="text-sm text-muted-foreground py-1">
                          <div class="flex items-center gap-1">
                                                        <Clock :size="10" />
                            {{ drone.lastUpdate }}
                          </div>
                        </TableCell>
                        <TableCell class="text-center py-1">
                          <ImageStatusBadge :status="drone.imgStatus" />
                        </TableCell>
                        <TableCell class="text-center py-1">
                                                                                                                                                                                                                                                                                                                                                                                                                <Button
                              v-if="drone.imgStatus === '待处理'"
                              variant="outline"
                              size="sm"
                              class="h-6 text-sm px-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:hover:bg-amber-900/40 border-amber-200 dark:border-amber-700"
                              @click="remindPilot(drone)"
                            >
                           <MessageCircle class="h-2 w-2 mr-1" />
                           提醒
                         </Button>
                                                                                                                                                                                                                                                                                                                                                                                                                <Button
                              v-if="drone.imgStatus === '失败'"
                              variant="outline"
                              size="sm"
                              class="h-6 text-sm px-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 border-red-200 dark:border-red-700"
                              @click="handleLocalUploadClick(drone.id)"
                            >
                           <UploadCloud class="h-2 w-2 mr-1" />
                           上传
                         </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                </div>
                
                <!-- 分页控件 -->
                <div class="flex items-center justify-between mt-3 pt-2 border-t flex-shrink-0">
                  <div class="text-sm text-muted-foreground">
                    显示第 {{ imageStartIndex + 1 }} - {{ imageEndIndex }} 条，共 {{ imageDrones.length }} 条 (第{{ imageCurrentPage }}/{{ imageTotalPages }}页)
                  </div>
                  
                  <div class="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      :disabled="imageCurrentPage === 1"
                      class="bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-700/50"
                      @click="imageCurrentPage = 1"
                    >
                      <ChevronsLeft class="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      :disabled="imageCurrentPage === 1"
                      class="bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-700/50"
                      @click="imageCurrentPage--"
                    >
                      <ChevronLeft class="h-4 w-4" />
                    </Button>
                    
                    <div class="flex items-center gap-1">
                      <Button
                        v-for="page in imageVisiblePages"
                        :key="page"
                        variant="outline"
                        size="sm"
                        :class="page === imageCurrentPage ? 'bg-primary text-primary-foreground' : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-700/50'"
                        @click="imageCurrentPage = page"
                      >
                        {{ page }}
                      </Button>
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      :disabled="imageCurrentPage === imageTotalPages"
                      class="bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-700/50"
                      @click="imageCurrentPage++"
                    >
                      <ChevronRight class="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      :disabled="imageCurrentPage === imageTotalPages"
                      class="bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-700/50"
                      @click="imageCurrentPage = imageTotalPages"
                    >
                      <ChevronsRight class="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                </div>
              </CardContent>
           </Card>
         </div>
       </div>
     </main>

     

    <!-- 隐藏的文件输入 -->
    <input
      ref="fileInputRef"
      type="file"
      class="hidden"
      accept="image/*,.pdf,.zip"
      @change="handleFileUpload"
    />

    <!-- AI摘要侧边栏 -->
    <AISummary
      :open="showAiSheet"
      @update:open="showAiSheet = $event"
      :incident-report="incidentReportText"
    />



    <!-- 偏离警报对话框 -->
    <AlertDialog :open="deviationAlert" @update:open="deviationAlert = $event">
      <template #title>
        <div class="flex items-center gap-2">
          <AlertTriangle class="text-destructive" />
          无人机航线偏离
        </div>
      </template>
      <template #description>
        无人机 {{ selectedDrone?.id }} 已偏离其预定航线。请选择一项纠正措施。
      </template>
      <template #actions>
        <Button variant="outline" @click="analyzeEvent">
          <Bot class="mr-2 h-4 w-4" />
          分析事件
        </Button>
        <div class="flex-grow" />
        <Button variant="outline" @click="deviationAlert = false">手动控制</Button>
        <Button @click="returnToBase">返航</Button>
      </template>
    </AlertDialog>

    

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useDroneStore } from '../stores/drone'
import { useToastStore } from '../stores/toast'
import type { Drone, EventLog, AssignedTask } from '../types/index'

 // 导入图标
 import {
   AlertTriangle,
   Wifi,
   WifiOff,
   PlusCircle,
   Clock,
   MessageCircle,
   UploadCloud,
   Bot,
   Package,
   Truck,
   ChevronLeft,
   ChevronRight,
   ChevronsLeft,
   ChevronsRight
 } from 'lucide-vue-next'

// 导入UI组件
import Button from './ui/Button.vue'
import Card from './ui/Card.vue'
import CardHeader from './ui/CardHeader.vue'
import CardTitle from './ui/CardTitle.vue'
import CardDescription from './ui/CardDescription.vue'
import CardContent from './ui/CardContent.vue'
import Table from './ui/Table.vue'
import TableHeader from './ui/TableHeader.vue'
import TableBody from './ui/TableBody.vue'
import TableRow from './ui/TableRow.vue'
import TableHead from './ui/TableHead.vue'
import TableCell from './ui/TableCell.vue'
import Badge from './ui/Badge.vue'

import AlertDialog from './ui/AlertDialog.vue'

// 导入自定义组件
import AISummary from './AISummary.vue'
import BarChart from './BarChart.vue'
import BatteryIcon from './BatteryIcon.vue'
import StatusBadge from './StatusBadge.vue'
import ImageStatusBadge from './ImageStatusBadge.vue'


// 使用stores和路由
const router = useRouter()
const droneStore = useDroneStore()
const toastStore = useToastStore()

 // 从store获取响应式数据
 const {
   drones,
   eventLogData,
   alertTrendsData,
   onlineDrones,
   activeTasks,
   totalAlerts
 } = storeToRefs(droneStore)

 // 从store获取方法
 const {
   updateDroneImageStatus
 } = droneStore

const { addToast } = toastStore

 // 响应式状态
 const selectedDrone = ref<Drone | null>(null)
 const deviationAlert = ref(false)
 const showAiSheet = ref(false)

 const uploadingDroneId = ref<string | null>(null)
 const isEventLogHighlighted = ref(false)
 const fileInputRef = ref<HTMLInputElement>()
 const eventLogRef = ref<any>(null)
 const imageTransferRef = ref<any>(null)
 
 // 图像传输状态分页相关状态
 const imageCurrentPage = ref(1)
 const imagePageSize = ref(8)
 
 // 跟踪已经显示过低电量警告的无人机
 const lowBatteryWarnedDrones = ref<Set<string>>(new Set())





const incidentReportText = computed(() => 
  `事件报告:
  日期/时间: ${new Date().toLocaleString()}
  无人机ID: ${selectedDrone.value?.id || 'DF-9Z3'}
  事件类型: 航线偏离
  描述: 无人机 ${selectedDrone.value?.id || 'DF-9Z3'} 在执行任务时，偏离预定航线约25米。偏离发生在开阔区域。飞行员对最初的自动警告没有响应，但在45秒后手动纠正了航线。天气状况晴朗，有微风。未报告损坏或进一步的并发症。`
)

// 图像传输状态分页相关计算属性
const imageDrones = computed(() => {
  return (drones.value || []).filter(d => d.imgStatus !== '不适用')
})

const imageTotalPages = computed(() => Math.ceil(imageDrones.value.length / imagePageSize.value))

const imageStartIndex = computed(() => (imageCurrentPage.value - 1) * imagePageSize.value)

const imageEndIndex = computed(() => Math.min(imageStartIndex.value + imagePageSize.value, imageDrones.value.length))

const paginatedImageDrones = computed(() => {
  return imageDrones.value.slice(imageStartIndex.value, imageEndIndex.value)
})

const imageVisiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, imageCurrentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(imageTotalPages.value, start + maxVisible - 1)
  
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// 方法
const setSelectedDrone = (drone: Drone) => {
  selectedDrone.value = drone
}

   const handleAlertIconClick = () => {
    // 滚动到事件日志
    eventLogRef.value?.$el?.scrollIntoView({ behavior: 'smooth' })
    
    // 高亮显示事件日志卡片
    isEventLogHighlighted.value = true
    
    // 2秒后取消高亮
    setTimeout(() => {
      isEventLogHighlighted.value = false
    }, 2000)
  }

const handleEventClick = (event: EventLog) => {
  if (!drones.value) return
  const drone = drones.value.find(d => d.id === event.droneId)
  if (!drone) return

  setSelectedDrone(drone)
  
  eventLogRef.value?.$el?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  switch (event.type) {
    case '偏离警报':
      handleDeviation(event.droneId)
      break
    case '低电量':
      addToast({
        title: `无人机 ${drone.id} 低电量`,
        description: "请关注。"
      })
      break
    case '图像传输失败':
      addToast({
        title: `无人机 ${drone.id} 图像传输失败`,
        description: "请在下方图像传输状态模块中处理。"
      })
             imageTransferRef.value?.$el?.scrollIntoView({ behavior: 'smooth' })
      break
    case '飞行员无响应':
      addToast({
        title: `飞行员 ${drone.pilot} 无响应`,
        description: `无人机 ${drone.id} 无响应。`,
        variant: "destructive"
      })
      break
  }
}

const handleDeviation = (droneId: string) => {
  const drone = drones.value.find(d => d.id === droneId)
  if (drone) {
    setSelectedDrone(drone)
    deviationAlert.value = true
  }
}

const handleLocalUploadClick = (droneId: string) => {
  uploadingDroneId.value = droneId
  fileInputRef.value?.click()
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file && uploadingDroneId.value) {
    updateDroneImageStatus(uploadingDroneId.value, '成功')
    addToast({
      title: "上传成功",
      description: `文件 '${file.name}' 上传成功，无人机 ${uploadingDroneId.value} 的状态已更新。`
    })
    uploadingDroneId.value = null
    
    if (fileInputRef.value) {
      fileInputRef.value.value = ""
    }
  }
}

const remindPilot = (drone: Drone) => {
  addToast({
    title: '提醒已发送',
    description: `已提醒飞行员 ${drone.pilot} 处理无人机 ${drone.id} 的待处理任务。`
  })
}

const analyzeEvent = () => {
  showAiSheet.value = true
  deviationAlert.value = false
}

const returnToBase = () => {
  addToast({
    title: "操作已发送",
    description: `无人机 ${selectedDrone.value?.id} 正在返航。`
  })
  deviationAlert.value = false
}

 const getPilotName = (droneId: string) => {
   if (!drones.value) return 'N/A'
   const drone = drones.value.find(d => d.id === droneId)
   return drone?.pilot || 'N/A'
 }

// 监听无人机电量变化
watch(drones, (newDrones) => {
  if (!newDrones) return
  
  newDrones.forEach(drone => {
    if (drone.battery > 0 && drone.battery < 20) {
      // 电量低于20%，显示警告
      if (!lowBatteryWarnedDrones.value.has(drone.id)) {
        addToast({
          title: "低电量警报",
          description: `无人机 ${drone.id} 电量低。建议返航。`,
          variant: "destructive"
        })
        lowBatteryWarnedDrones.value.add(drone.id)
      }
    } else if (drone.battery >= 20) {
      // 电量恢复到20%以上，从警告列表中移除
      if (lowBatteryWarnedDrones.value.has(drone.id)) {
        addToast({
          title: "电量恢复",
          description: `无人机 ${drone.id} 电量已恢复正常。`,
          variant: "default"
        })
        lowBatteryWarnedDrones.value.delete(drone.id)
      }
    }
  })
}, { deep: true })

// 生命周期
onMounted(() => {
  // 初始化时检查低电量无人机
  if (drones.value) {
    const lowBatteryDrones = drones.value.filter(d => d.battery > 0 && d.battery < 20)
    lowBatteryDrones.forEach(drone => {
      if (!lowBatteryWarnedDrones.value.has(drone.id)) {
        addToast({
          title: "低电量警报",
          description: `无人机 ${drone.id} 电量低。建议返航。`,
          variant: "destructive"
        })
        lowBatteryWarnedDrones.value.add(drone.id)
      }
    })
  }
})
</script> 