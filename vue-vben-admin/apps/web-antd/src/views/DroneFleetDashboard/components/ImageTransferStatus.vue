<template>
  <div class="bg-background flex h-screen w-full flex-col overflow-auto">
    <!-- 主要内容区域 -->
    <main class="flex h-full flex-1 flex-col gap-2 p-2 md:p-3">
      <!-- 页面标题 -->
      <div class="mb-4">
        <h1 class="text-2xl font-bold text-foreground">图像传输状态</h1>
        <p class="text-muted-foreground">监控和管理图像传输任务状态</p>
      </div>

      <!-- 图像传输状态卡片 -->
      <Card class="flex h-full min-h-[600px] flex-col">
        <CardHeader class="pb-3">
          <div class="flex items-start justify-between">
            <div>
              <CardTitle class="text-base">图像传输状态</CardTitle>
              <CardDescription class="text-sm"
                >最近图像传输任务的状态</CardDescription
              >
            </div>
            <Button
              @click="router.push('/drone-fleet-dashboard')"
              variant="outline"
              size="sm"
              class="border-blue-200 bg-blue-50 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-900/20 dark:hover:bg-blue-900/40"
            >
              <ArrowLeft class="mr-1 h-2 w-2" />
              返回仪表板
            </Button>
          </div>
        </CardHeader>
        <CardContent class="flex-1 overflow-hidden p-3">
          <div class="flex h-full flex-col">
            <div class="min-h-0 flex-1 overflow-y-auto">
              <Table style="table-layout: fixed" class="text-sm">
                <TableHeader>
                  <TableRow class="h-7 bg-slate-50 dark:bg-slate-800/60">
                    <TableHead
                      class="w-[18%] bg-slate-100 text-sm dark:bg-slate-700/80"
                      >无人机ID</TableHead
                    >
                    <TableHead
                      class="w-[27%] bg-slate-100 text-sm dark:bg-slate-700/80"
                      >任务</TableHead
                    >
                    <TableHead
                      class="w-[20%] bg-slate-100 text-sm dark:bg-slate-700/80"
                      >更新时间</TableHead
                    >
                    <TableHead
                      class="w-[100px] bg-slate-100 text-center text-sm dark:bg-slate-700/80"
                      >状态</TableHead
                    >
                    <TableHead
                      class="w-[130px] bg-slate-100 text-center text-sm dark:bg-slate-700/80"
                      >操作</TableHead
                    >
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow
                    v-for="drone in paginatedImageDrones"
                    :key="drone.id"
                    :class="`h-6 ${selectedDrone?.id === drone.id ? 'bg-muted/60' : ''}`"
                  >
                    <TableCell class="py-1 text-sm">{{
                      drone.id
                    }}</TableCell>
                    <TableCell class="py-1 text-sm">{{
                      drone.mission
                    }}</TableCell>
                    <TableCell class="text-muted-foreground py-1 text-sm">
                      <div class="flex items-center gap-1">
                        <Clock :size="10" />
                        {{ drone.lastUpdate }}
                      </div>
                    </TableCell>
                    <TableCell class="py-1 text-center">
                      <ImageStatusBadge :status="drone.imgStatus" />
                    </TableCell>
                    <TableCell class="py-1 text-center">
                      <Button
                        v-if="drone.imgStatus === '待处理'"
                        variant="outline"
                        size="sm"
                        class="h-6 border-amber-200 bg-amber-50 px-2 text-sm hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-900/20 dark:hover:bg-amber-900/40"
                        @click="remindPilot(drone)"
                      >
                        <MessageCircle class="mr-1 h-2 w-2" />
                        提醒
                      </Button>
                      <Button
                        v-if="drone.imgStatus === '失败'"
                        variant="outline"
                        size="sm"
                        class="h-6 border-red-200 bg-red-50 px-2 text-sm hover:bg-red-100 dark:border-red-700 dark:bg-red-900/20 dark:hover:bg-red-900/40"
                        @click="handleLocalUploadClick(drone.id)"
                      >
                        <UploadCloud class="mr-1 h-2 w-2" />
                        上传
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <!-- 分页控件 -->
            <div
              class="mt-3 flex flex-shrink-0 items-center justify-between border-t pt-2"
            >
              <div class="text-muted-foreground text-sm">
                显示第 {{ imageStartIndex + 1 }} -
                {{ imageEndIndex }} 条，共 {{ imageDrones.length }} 条 (第{{
                  imageCurrentPage
                }}/{{ imageTotalPages }}页)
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
                    :class="
                      page === imageCurrentPage
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-700/50'
                    "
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
    </main>

    <!-- 隐藏的文件输入 -->
    <input
      ref="fileInputRef"
      type="file"
      class="hidden"
      accept="image/*,.pdf,.zip"
      @change="handleFileUpload"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useDroneStore } from '../stores/drone';
import { useToastStore } from '../stores/toast';
import type { Drone } from '../types/index';

// 导入图标
import {
  Clock,
  MessageCircle,
  UploadCloud,
  ArrowLeft,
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

// 导入自定义组件
import ImageStatusBadge from './ImageStatusBadge.vue';

// 使用stores和路由
const router = useRouter();
const droneStore = useDroneStore();
const toastStore = useToastStore();

// 从store获取响应式数据
const { drones } = storeToRefs(droneStore);

// 从store获取方法
const { updateDroneImageStatus } = droneStore;
const { addToast } = toastStore;

// 响应式状态
const selectedDrone = ref<Drone | null>(null);
const uploadingDroneId = ref<string | null>(null);
const fileInputRef = ref<HTMLInputElement>();

// 图像传输状态分页相关状态
const imageCurrentPage = ref(1);
const imagePageSize = ref(8);

// 图像传输状态分页相关计算属性
const imageDrones = computed(() => {
  return (drones.value || []).filter((d) => d.imgStatus !== '不适用');
});

const imageTotalPages = computed(() =>
  Math.ceil(imageDrones.value.length / imagePageSize.value),
);

const imageStartIndex = computed(
  () => (imageCurrentPage.value - 1) * imagePageSize.value,
);

const imageEndIndex = computed(() =>
  Math.min(
    imageStartIndex.value + imagePageSize.value,
    imageDrones.value.length,
  ),
);

const paginatedImageDrones = computed(() => {
  return imageDrones.value.slice(imageStartIndex.value, imageEndIndex.value);
});

const imageVisiblePages = computed(() => {
  const pages = [];
  const maxVisible = 5;
  let start = Math.max(1, imageCurrentPage.value - Math.floor(maxVisible / 2));
  let end = Math.min(imageTotalPages.value, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  return pages;
});

// 方法
const setSelectedDrone = (drone: Drone) => {
  selectedDrone.value = drone;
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

const remindPilot = (drone: Drone) => {
  addToast({
    title: '提醒已发送',
    description: `已提醒飞行员 ${drone.pilot} 处理无人机 ${drone.id} 的待处理任务。`,
  });
};
</script>

<style scoped>
/* 可以添加自定义样式 */
</style>
