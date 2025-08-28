<template>
  <!-- 主仪表板容器 -->
  <div class="bg-background flex h-screen w-full flex-col overflow-auto">
    <!-- 主要内容区域 -->
    <main class="flex h-full flex-1 flex-col gap-2 p-2 md:p-3">
      <!-- 统计卡片区域 -->
      <div
        class="mb-4 rounded-lg border border-slate-200/50 bg-white/60 p-3 backdrop-blur-sm dark:border-slate-700/50 dark:bg-slate-800/60"
      >
        <div
          class="grid h-auto min-h-[80px] grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
        >
          <Card class="flex flex-col bg-blue-100 dark:bg-blue-900/40">
            <CardHeader
              class="flex flex-row items-center justify-between space-y-0 px-3 pb-1 pt-2"
            >
              <CardTitle
                class="text-sm font-medium text-blue-900 dark:text-blue-100"
                >总无人机</CardTitle
              >
              <Package class="h-3 w-3 text-blue-800 dark:text-blue-200 drone-icon" />
            </CardHeader>
            <CardContent
              class="flex flex-1 flex-col justify-center px-3 pb-2 pt-1"
            >
              <div class="text-lg font-bold text-blue-900 dark:text-blue-100">
                {{ Math.floor(animatedDrones) }}
              </div>
              <p class="text-xs text-blue-700 dark:text-blue-300">
                机队中的无人机总数
              </p>
            </CardContent>
          </Card>
          <Card class="flex flex-col bg-green-100 dark:bg-green-900/40">
            <CardHeader
              class="flex flex-row items-center justify-between space-y-0 px-3 pb-1 pt-2"
            >
              <CardTitle
                class="text-sm font-medium text-green-900 dark:text-green-100"
                >在线无人机</CardTitle
              >
              <Wifi class="h-3 w-3 text-green-800 dark:text-green-200 online-icon" />
            </CardHeader>
            <CardContent
              class="flex flex-1 flex-col justify-center px-3 pb-2 pt-1"
            >
              <div class="text-lg font-bold text-green-900 dark:text-green-100">
                {{ Math.floor(animatedOnlineDrones) }}
              </div>
              <p class="text-xs text-green-700 dark:text-green-300">
                当前在线并可操作
              </p>
            </CardContent>
          </Card>
          <Card class="flex flex-col bg-amber-100 dark:bg-amber-900/40">
            <CardHeader
              class="flex flex-row items-center justify-between space-y-0 px-3 pb-1 pt-2"
            >
              <CardTitle
                class="text-sm font-medium text-amber-900 dark:text-amber-100"
                >进行中任务</CardTitle
              >
              <Truck class="h-3 w-3 text-amber-800 dark:text-amber-200 task-icon" />
            </CardHeader>
            <CardContent
              class="flex flex-1 flex-col justify-center px-3 pb-2 pt-1"
            >
              <div class="text-lg font-bold text-amber-900 dark:text-amber-100">
                {{ Math.floor(animatedActiveTasks) }}
              </div>
              <p class="text-xs text-amber-700 dark:text-amber-300">
                正在执行的任务数量
              </p>
            </CardContent>
          </Card>
          <Card class="flex flex-col bg-red-100 dark:bg-red-900/40">
            <CardHeader
              class="flex flex-row items-center justify-between space-y-0 px-3 pb-1 pt-2"
            >
              <CardTitle
                class="text-sm font-medium text-red-900 dark:text-red-100"
                >活跃警报</CardTitle
              >
              <AlertTriangle class="h-3 w-3 text-red-800 dark:text-red-200 alert-icon" />
            </CardHeader>
            <CardContent
              class="flex flex-1 flex-col justify-center px-3 pb-2 pt-1"
            >
              <div class="text-lg font-bold text-red-900 dark:text-red-100">
                {{ Math.floor(animatedTotalAlerts) }}
              </div>
              <p class="text-xs text-red-700 dark:text-red-300">
                需要关注的事件总数
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <!-- 主要内容网格 -->
      <div
        class="grid min-h-[calc(100vh-12vh-1rem)] flex-1 grid-cols-5 gap-2"
      >
        <!-- 左侧地图区域 (3/5 = 60%) -->
        <div class="col-span-3">
          <Card class="flex h-full min-h-[380px] flex-col">
            <CardHeader class="pb-3">
              <CardTitle class="text-base">广东无人机航线监控</CardTitle>
              <CardDescription class="text-sm"
                >实时监控无人机位置和航线状态</CardDescription
              >
            </CardHeader>
            <CardContent class="flex-1 overflow-hidden p-3">
              <DroneMap />
            </CardContent>
          </Card>
        </div>

        <!-- 右侧区域 (2/5 = 40%) -->
        <div class="col-span-2 flex flex-col gap-2">
          <!-- 上方警报趋势 (40%高度) -->
          <div class="h-[40%]">
            <Card class="flex h-full flex-col">
              <CardHeader class="pb-3">
                <CardTitle class="text-base">警报趋势</CardTitle>
                <CardDescription class="text-sm"
                  >聚合的警报数据</CardDescription
                >
              </CardHeader>
              <CardContent class="flex-1 overflow-hidden p-3">
                <div class="h-full w-full">
                  <PieChart :data="alertTrendsData" :height="200" :debug="true" />
                </div>
              </CardContent>
            </Card>
          </div>

          <!-- 下方事件日志 (60%高度) -->
          <div class="h-[60%]">
            <Card
              ref="eventLogRef"
              class="flex h-full flex-col"
              :class="{
                'ring-2 ring-red-500 ring-opacity-50': isEventLogHighlighted,
              }"
            >
              <CardHeader class="pb-3">
                <CardTitle class="text-base">事件日志</CardTitle>
                <CardDescription class="text-sm"
                  >最近的警告和系统事件。</CardDescription
                >
              </CardHeader>
              <CardContent class="flex-1 overflow-hidden p-3">
                <div class="flex flex-col h-full">
                  <!-- 表格区域 -->
                  <div class="flex-1 overflow-y-auto mb-2">
                    <Table style="table-layout: fixed" class="text-sm">
                      <TableHeader>
                        <TableRow class="h-7 bg-slate-50 dark:bg-slate-800/60">
                          <TableHead
                            class="w-[25%] bg-slate-100 text-sm dark:bg-slate-700/80"
                            >类型</TableHead
                          >
                          <TableHead
                            class="w-[20%] bg-slate-100 text-sm dark:bg-slate-700/80"
                            >无人机ID</TableHead
                          >
                          <TableHead
                            class="w-[20%] bg-slate-100 text-sm dark:bg-slate-700/80"
                            >时间</TableHead
                          >
                          <TableHead
                            class="bg-slate-100 text-sm dark:bg-slate-700/80"
                            >详情</TableHead
                          >
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow
                          v-for="(event, i) in eventLogData"
                          :key="i"
                          @click="handleEventClick(event)"
                          class="hover:bg-muted/60 h-6 cursor-pointer"
                        >
                          <TableCell class="py-1 text-sm">
                            <Badge
                              :variant="
                                event.type === '偏离警报' ||
                                event.type === '飞行员无响应' ||
                                event.type === '低电量'
                                  ? 'destructive'
                                  : 'outline'
                              "
                              class="text-sm"
                            >
                              <AlertTriangle class="mr-1 h-2 w-2" />
                              {{ event.type }}
                            </Badge>
                          </TableCell>
                          <TableCell class="py-1 text-sm">{{
                            event.droneId
                          }}</TableCell>
                          <TableCell class="py-1 text-sm">{{
                            event.time
                          }}</TableCell>
                          <TableCell class="py-1 text-sm">{{
                            event.details
                          }}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  
                  <!-- 底部按钮区域 -->
                  <div class="flex gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <Button
                      @click="router.push('/task-management')"
                      variant="outline"
                      size="sm"
                      class="flex-1 border-blue-200 bg-blue-50 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-900/20 dark:hover:bg-blue-900/40"
                    >
                      <PlusCircle class="mr-1 h-2 w-2" />
                      任务管理
                    </Button>
                    <Button
                      @click="router.push('/drone-fleet-status')"
                      variant="outline"
                      size="sm"
                      class="flex-1 border-green-200 bg-green-50 hover:bg-green-100 dark:border-green-700 dark:bg-green-900/20 dark:hover:bg-green-900/40"
                    >
                      <Package class="mr-1 h-2 w-2" />
                      机队状态
                    </Button>
                    <Button
                      @click="router.push('/image-transfer-status')"
                      variant="outline"
                      size="sm"
                      class="flex-1 border-purple-200 bg-purple-50 hover:bg-purple-100 dark:border-purple-700 dark:bg-purple-900/20 dark:hover:bg-purple-900/40"
                    >
                      <UploadCloud class="mr-1 h-2 w-2" />
                      图像传输
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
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
        <Button variant="outline" @click="deviationAlert = false"
          >手动控制</Button
        >
        <Button @click="returnToBase">返航</Button>
      </template>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useDroneStore } from '../stores/drone';
import { useToastStore } from '../stores/toast';
import type { Drone, EventLog, AssignedTask } from '../types/index';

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
  ChevronsRight,
} from 'lucide-vue-next';

// 导入UI组件
import Button from './ui/Button.vue';
import Card from './ui/Card.vue';
import CardHeader from './ui/CardHeader.vue';
import CardTitle from './ui/CardTitle.vue';
import CardDescription from './ui/CardDescription.vue';
import CardContent from './ui/CardContent.vue';
import Table from './ui/Table.vue';
import TableHeader from './ui/TableHeader.vue';
import TableBody from './ui/TableBody.vue';
import TableRow from './ui/TableRow.vue';
import TableHead from './ui/TableHead.vue';
import TableCell from './ui/TableCell.vue';
import Badge from './ui/Badge.vue';

import AlertDialog from './ui/AlertDialog.vue';

// 导入自定义组件
import AISummary from './AISummary.vue';
import PieChart from './PieChart.vue';
import BatteryIcon from './BatteryIcon.vue';
import StatusBadge from './StatusBadge.vue';
import ImageStatusBadge from './ImageStatusBadge.vue';
import DroneMap from './DroneMap.vue';

// 使用stores和路由
const router = useRouter();
const droneStore = useDroneStore();
const toastStore = useToastStore();

// 从store获取响应式数据
const {
  drones,
  eventLogData,
  alertTrendsData,
  onlineDrones,
  activeTasks,
  totalAlerts,
} = storeToRefs(droneStore);

// 从store获取方法
const { updateDroneImageStatus } = droneStore;

const { addToast } = toastStore;

// 响应式状态
const selectedDrone = ref<Drone | null>(null);
const deviationAlert = ref(false);
const showAiSheet = ref(false);

const uploadingDroneId = ref<string | null>(null);
const isEventLogHighlighted = ref(false);
const fileInputRef = ref<HTMLInputElement>();
const eventLogRef = ref<any>(null);

// 跟踪已经显示过低电量警告的无人机
const lowBatteryWarnedDrones = ref<Set<string>>(new Set());

// 动画相关的响应式数据
const animatedDrones = ref(0);
const animatedOnlineDrones = ref(0);
const animatedActiveTasks = ref(0);
const animatedTotalAlerts = ref(0);

// 计算属性确保数据正确
const dronesCount = computed(() => drones.value?.length || 0);
const onlineDronesCount = computed(() => onlineDrones.value?.length || 0);
const activeTasksCount = computed(() => activeTasks.value?.length || 0);
const totalAlertsCount = computed(() => totalAlerts.value || 0);

// 数字递增动画函数
function animateNumber(target: number, current: any, duration = 2000) {
  // 确保target是有效数字
  if (isNaN(target) || target < 0) {
    current.value = 0;
    return;
  }
  
  console.log(`Starting animation: target=${target}, current=${current.value}`);
  
  // 清除之前的定时器
  if (current._timer) {
    clearInterval(current._timer);
  }
  
  const startTime = Date.now();
  const startValue = 0;
  
  function update() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // 使用缓动函数
    const easeOutQuart = 1 - Math.pow(1 - progress, 4);
    current.value = Math.floor(startValue + (target - startValue) * easeOutQuart);
    
    if (progress < 1) {
      current._timer = requestAnimationFrame(update);
    } else {
      current.value = target;
      current._timer = null;
      console.log(`Animation completed: ${target}`);
    }
  }
  
  update();
}

// 监听数据变化并触发动画
watch(dronesCount, (newVal) => {
  console.log('drones count changed:', newVal);
  animateNumber(newVal, animatedDrones);
}, { immediate: true });

watch(onlineDronesCount, (newVal) => {
  console.log('onlineDrones count changed:', newVal);
  animateNumber(newVal, animatedOnlineDrones);
}, { immediate: true });

watch(activeTasksCount, (newVal) => {
  console.log('activeTasks count changed:', newVal);
  animateNumber(newVal, animatedActiveTasks);
}, { immediate: true });

watch(totalAlertsCount, (newVal) => {
  console.log('totalAlerts count changed:', newVal);
  animateNumber(newVal, animatedTotalAlerts);
}, { immediate: true });

const incidentReportText = computed(
  () =>
    `事件报告:
  日期/时间: ${new Date().toLocaleString()}
  无人机ID: ${selectedDrone.value?.id || 'DF-9Z3'}
  事件类型: 航线偏离
  描述: 无人机 ${selectedDrone.value?.id || 'DF-9Z3'} 在执行任务时，偏离预定航线约25米。偏离发生在开阔区域。飞行员对最初的自动警告没有响应，但在45秒后手动纠正了航线。天气状况晴朗，有微风。未报告损坏或进一步的并发症。`,
);



// 方法
const setSelectedDrone = (drone: Drone) => {
  selectedDrone.value = drone;
};

const handleAlertIconClick = () => {
  // 滚动到事件日志
  eventLogRef.value?.$el?.scrollIntoView({ behavior: 'smooth' });

  // 高亮显示事件日志卡片
  isEventLogHighlighted.value = true;

  // 2秒后取消高亮
  setTimeout(() => {
    isEventLogHighlighted.value = false;
  }, 2000);
};

const handleEventClick = (event: EventLog) => {
  if (!drones.value) return;
  const drone = drones.value.find((d) => d.id === event.droneId);
  if (!drone) return;

  setSelectedDrone(drone);

  eventLogRef.value?.$el?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });

  switch (event.type) {
    case '偏离警报':
      handleDeviation(event.droneId);
      break;
    case '低电量':
      addToast({
        title: `无人机 ${drone.id} 低电量`,
        description: '请关注。',
      });
      break;
          case '图像传输失败':
        addToast({
          title: `无人机 ${drone.id} 图像传输失败`,
          description: '请通过事件日志中的图像传输按钮处理。',
        });
        break;
    case '飞行员无响应':
      addToast({
        title: `飞行员 ${drone.pilot} 无响应`,
        description: `无人机 ${drone.id} 无响应。`,
        variant: 'destructive',
      });
      break;
  }
};

const handleDeviation = (droneId: string) => {
  const drone = drones.value.find((d) => d.id === droneId);
  if (drone) {
    setSelectedDrone(drone);
    deviationAlert.value = true;
  }
};

const handleLocalUploadClick = (droneId: string) => {
  uploadingDroneId.value = droneId;
  fileInputRef.value?.click();
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file && uploadingDroneId.value) {
    updateDroneImageStatus(uploadingDroneId.value, '成功');
    addToast({
      title: '上传成功',
      description: `文件 '${file.name}' 上传成功，无人机 ${uploadingDroneId.value} 的状态已更新。`,
    });
    uploadingDroneId.value = null;

    if (fileInputRef.value) {
      fileInputRef.value.value = '';
    }
  }
};



const analyzeEvent = () => {
  showAiSheet.value = true;
  deviationAlert.value = false;
};

const returnToBase = () => {
  addToast({
    title: '操作已发送',
    description: `无人机 ${selectedDrone.value?.id} 正在返航。`,
  });
  deviationAlert.value = false;
};

const getPilotName = (droneId: string) => {
  if (!drones.value) return 'N/A';
  const drone = drones.value.find((d) => d.id === droneId);
  return drone?.pilot || 'N/A';
};

// 监听无人机电量变化
watch(
  drones,
  (newDrones) => {
    if (!newDrones) return;

    newDrones.forEach((drone) => {
      if (drone.battery > 0 && drone.battery < 20) {
        // 电量低于20%，显示警告
        if (!lowBatteryWarnedDrones.value.has(drone.id)) {
          addToast({
            title: '低电量警报',
            description: `无人机 ${drone.id} 电量低。建议返航。`,
            variant: 'destructive',
          });
          lowBatteryWarnedDrones.value.add(drone.id);
        }
      } else if (drone.battery >= 20) {
        // 电量恢复到20%以上，从警告列表中移除
        if (lowBatteryWarnedDrones.value.has(drone.id)) {
          addToast({
            title: '电量恢复',
            description: `无人机 ${drone.id} 电量已恢复正常。`,
            variant: 'default',
          });
          lowBatteryWarnedDrones.value.delete(drone.id);
        }
      }
    });
  },
  { deep: true },
);

// 生命周期
onMounted(() => {
  // 初始化动画数据
  console.log('=== Dashboard Component Mounted ===');
  console.log('drones:', drones.value);
  console.log('drones length:', drones?.length);
  console.log('onlineDrones:', onlineDrones.value);
  console.log('onlineDrones length:', onlineDrones.length);
  console.log('activeTasks:', activeTasks.value);
  console.log('activeTasks length:', activeTasks.length);
  console.log('totalAlerts:', totalAlerts.value);
  console.log('totalAlerts length:', totalAlerts);
  
  // 手动触发初始动画
  nextTick(() => {
    console.log('=== Triggering Initial Animations ===');
    
    // 延迟一点时间确保store数据完全加载
    setTimeout(() => {
      console.log(`Starting animations: drones=${dronesCount.value}, online=${onlineDronesCount.value}, active=${activeTasksCount.value}, alerts=${totalAlertsCount.value}`);
      
      // 直接触发实际动画
      animateNumber(dronesCount.value, animatedDrones);
      animateNumber(onlineDronesCount.value, animatedOnlineDrones);
      animateNumber(activeTasksCount.value, animatedActiveTasks);
      animateNumber(totalAlertsCount.value, animatedTotalAlerts);
    }, 100);
  });
  
  // 初始化时检查低电量无人机
  if (drones.value) {
    const lowBatteryDrones = drones.value.filter(
      (d) => d.battery > 0 && d.battery < 20,
    );
    lowBatteryDrones.forEach((drone) => {
      if (!lowBatteryWarnedDrones.value.has(drone.id)) {
        addToast({
          title: '低电量警报',
          description: `无人机 ${drone.id} 电量低。建议返航。`,
          variant: 'destructive',
        });
        lowBatteryWarnedDrones.value.add(drone.id);
      }
    });
  }
});
</script>

<style scoped>
/* 无人机图标旋转动画 */
.drone-icon {
  animation: rotate 3s linear infinite;
}

/* 在线图标脉冲动画 */
.online-icon {
  animation: pulse 2s ease-in-out infinite;
}

/* 任务图标上下浮动 */
.task-icon {
  animation: float 2s ease-in-out infinite;
}

/* 警报图标闪烁动画 */
.alert-icon {
  animation: blink 1.5s ease-in-out infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.8; }
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-3px); }
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
