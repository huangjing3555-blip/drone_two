<template>
  <div class="bg-background flex h-screen w-full flex-col overflow-auto">
    <!-- 主要内容区域 -->
    <main class="flex h-full flex-1 flex-col gap-2 p-2 md:p-3">
      <!-- 页面标题 -->
      <div class="mb-4">
        <h1 class="text-2xl font-bold text-foreground">无人机机队状态</h1>
        <p class="text-muted-foreground">监控和管理无人机机队状态</p>
      </div>

            <!-- 主要内容网格 - 左右布局 -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <!-- 左侧：无人机地图卡片 -->
        <Card class="flex h-full min-h-[600px] flex-col">
          <CardHeader class="pb-3">
            <CardTitle class="text-base">广东省无人机航线地图</CardTitle>
            <CardDescription class="text-sm"
              >实时显示广东省内无人机航线动态。</CardDescription
            >
          </CardHeader>
          <CardContent class="flex-1 overflow-hidden p-3">
            <div class="h-full min-h-[500px]">
              <DroneMap />
            </div>
          </CardContent>
        </Card>

        <!-- 右侧：无人机机队状态卡片 -->
        <Card class="flex h-full min-h-[600px] flex-col">
        <CardHeader class="pb-3">
          <div class="flex items-start justify-between">
            <div>
              <CardTitle class="text-base">无人机机队状态</CardTitle>
              <CardDescription class="text-sm"
                >每架无人机状况概览。</CardDescription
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
          <div class="h-full overflow-y-auto">
            <Table style="table-layout: fixed" class="text-sm">
              <TableHeader>
                <TableRow class="h-7 bg-slate-50 dark:bg-slate-800/60">
                  <TableHead
                    class="w-[25%] bg-slate-100 text-sm dark:bg-slate-700/80"
                    >ID</TableHead
                  >
                  <TableHead
                    class="w-[30%] bg-slate-100 text-sm dark:bg-slate-700/80"
                    >电量</TableHead
                  >
                  <TableHead
                    class="bg-slate-100 text-sm dark:bg-slate-700/80"
                    >飞行员</TableHead
                  >
                  <TableHead
                    class="w-[90px] bg-slate-100 text-center text-sm dark:bg-slate-700/80"
                    >状态</TableHead
                  >
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow
                  v-for="drone in drones"
                  :key="drone.id"
                  @click="setSelectedDrone(drone)"
                  :class="`h-6 cursor-pointer ${selectedDrone?.id === drone.id ? 'bg-muted/60' : ''}`"
                >
                  <TableCell class="py-1 text-sm font-medium">{{
                    drone.id
                  }}</TableCell>
                  <TableCell class="flex items-center gap-1 py-1 text-sm">
                    <BatteryIcon :level="drone.battery" />
                    {{ drone.battery > 0 ? `${drone.battery}%` : '不适用' }}
                  </TableCell>
                  <TableCell class="py-1 text-sm">
                    <div class="flex items-center gap-1">
                      <Wifi
                        v-if="drone.responsive"
                        :size="12"
                        class="text-green-500"
                      />
                      <WifiOff v-else :size="12" class="text-red-600" />
                      {{ drone.pilot }}
                    </div>
                  </TableCell>
                  <TableCell class="py-1 text-center">
                    <StatusBadge :status="drone.status" />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      </div> <!-- 结束网格容器 -->

    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useDroneStore } from '../stores/drone';
import type { Drone } from '../types/index';

// 导入图标
import {
  Wifi,
  WifiOff,
  ArrowLeft,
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
import BatteryIcon from './BatteryIcon.vue';
import StatusBadge from './StatusBadge.vue';
import DroneMap from './DroneMap.vue';

// 使用stores和路由
const router = useRouter();
const droneStore = useDroneStore();

// 从store获取响应式数据
const { drones } = storeToRefs(droneStore);

// 响应式状态
const selectedDrone = ref<Drone | null>(null);

// 方法
const setSelectedDrone = (drone: Drone) => {
  selectedDrone.value = drone;
};
</script>

<style scoped>
/* 可以添加自定义样式 */
</style>
