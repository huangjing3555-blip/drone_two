<script lang="ts" setup>
import statusDefaultimg from './default_img/under-delivery.png';
import statusArrivedimg from './default_img/under-delivery.png'; // 此处接实物图
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { CheckOutlined } from '@ant-design/icons-vue';
import {
  Card,
  Statistic,
  Steps,
  Button,
  message,
  Modal,
  Rate,
  Input,
} from 'ant-design-vue';
import BaiduMap from './BaiduMap.vue';
import {
  getDroneStatus,
  getDroneTelemetry,
  getDroneHistory,
  submitSignConfirmation,
  submitRating,
  getLogisticsStatus,
  convertToLogisticsData,
  calculateRemainingTime,
  type DroneStatusData,
  type LogisticsData,
  type HistoryRecord,
  type StatsData,
  type RatingData,
} from '#/api/droneStatus';

const { Step } = Steps;

const props = defineProps({
  droneId: {
    type: String,
    required: false,
    default: 'DRONE-001',
  },
});

const signLoading = ref(false);
const lastUpdated = ref<string | null>(null);
const isSigning = ref(false);
const isLoading = ref(false);
const error = ref<Error | null>(null);

// 无人机状态数据
const droneStatus = ref<DroneStatusData | null>({
  droneId: 'DRONE-001', //(模拟数据)
  serialNumber: 'SN-001',
  model: 'DJI-Mavic-3',
  status: 'FLYING', //(模拟数据)
  approvedAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  batteryPercentage: 85,
  position: {
    latitude: 39.918,
    longitude: 116.42,
    altitude: 120,
  }, //(模拟数据)
  speed: 15.5,
  lastHeartbeat: new Date().toISOString(),
  flightMode: 'AUTO',
  connected: true,
});

// 物流数据
const logisticsData = ref<LogisticsData>({
  departed: true,
  departureTime: new Date(Date.now() - 1 * 60 * 1000).toISOString(), // 1分钟前起飞(模拟数据)
  arrived: false,
  arrivalTime: null,
  signed: false,
  signTime: null,
  estimatedArrival: new Date(Date.now() + 1 * 60 * 1000).toISOString(), // 1分钟后到达(模拟数据)
});

// 【无人机追踪部分】
// 地图订单数据（模拟数据）
const orderData = ref<{
  orderId: string;
  from: string;
  to: string;
  fromCoords?: [number, number];
  toCoords?: [number, number];
  path?: [number, number][];
  droneCoords?: [number, number];
  pilotName?: string;
} | null>({
  orderId: 'ORDER-2024-001',
  from: '北京仓库',
  to: '朝阳区配送点',
  fromCoords: [116.404, 39.915],
  toCoords: [116.45, 39.92],
  path: [
    [116.404, 39.915],
    [116.42, 39.918],
    [116.45, 39.92],
  ],
  droneCoords: [116.42, 39.918],
});

// 【订单状态部分】
// 计算属性
const statusStep = computed(() => {
  if (logisticsData.value.signed) return 3;
  if (logisticsData.value.arrived) return 2;
  return logisticsData.value.departed ? 1 : 0;
});

const remainingTimeText = computed(() => {
  if (logisticsData.value.arrived) return '已到达';

  const eta = logisticsData.value.estimatedArrival;
  if (!eta) return '计算中...';

  const now = new Date();
  const arrivalTime = new Date(eta);
  const diff = arrivalTime.getTime() - now.getTime();

  if (diff <= 0) return '即将到达';

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours === 0) {
    return `预计剩余：${minutes}分钟`;
  } else {
    return `预计剩余：${hours}小时${minutes}分钟`;
  }
});

// 方法
const formatTime = (time: string | null): string => {
  return time ? new Date(time).toLocaleString('zh-CN') : '--';
};

const fetchData = async () => {
  try {
    isLoading.value = true;
    error.value = null;

    // 获取无人机状态、遥测数据、物流状态和历史记录
    const [statusRes, telemetryRes, logisticsRes, historyRes] =
      await Promise.all([
        getDroneStatus(props.droneId),
        getDroneTelemetry(props.droneId).catch(() => null), // 遥测数据可能不可用
        getLogisticsStatus(props.droneId),
        getDroneHistory(props.droneId),
      ]);

    // 更新无人机状态数据
    droneStatus.value = statusRes;

    // 使用真实的物流数据
    logisticsData.value = logisticsRes;

    // 更新历史记录
    historyRecords.value = historyRes;

    // 更新订单数据（用于地图显示）
    if (logisticsData.value.departed && !logisticsData.value.signed) {
      // 模拟订单数据
      orderData.value = {
        orderId: props.droneId,
        from: '北京市朝阳区',
        to: '北京市海淀区',
        fromCoords: [116.404, 39.915],
        toCoords: [116.307, 39.984],
        path: [
          [116.404, 39.915],
          [116.35, 39.95],
          [116.307, 39.984],
        ],
        pilotName: '张三',
      };
    } else {
      orderData.value = null;
    }

    lastUpdated.value = new Date().toISOString();
  } catch (err) {
    error.value = err as Error;
    message.error('获取无人机数据失败');
  } finally {
    isLoading.value = false;
  }
};

// 【签收状态部分】
// 订单耗时
const calculateOrderDuration = (
  departureTime: string | null,
  signTime: string | null,
): string => {
  if (!departureTime || !signTime) {
    return '未知';
  }

  const departure = new Date(departureTime);
  const sign = new Date(signTime);
  const diffMs = sign.getTime() - departure.getTime();

  if (diffMs <= 0) {
    return '0分钟';
  }

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  if (hours === 0) {
    return `${minutes}分钟`;
  } else {
    return `${hours}小时${minutes}分钟`;
  }
};

// 用户签收确认
const handleSignConfirmation = () => {
  logisticsData.value.signed = true;
  logisticsData.value.signTime = new Date().toISOString();
  if (droneStatus.value) {
    droneStatus.value.status = 'IDLE';
  }
  // 添加新的历史记录
  const newRecord: HistoryRecord = {
    id: `delivery-${Date.now()}`,
    orderNumber:
      orderData.value?.orderId ||
      `DR-${new Date().getFullYear()}-${Date.now()}`,
    date: new Date().toISOString(),
    status: 'completed',
    from: orderData.value?.from || '未知起点',
    to: orderData.value?.to || '未知终点',
    duration: calculateOrderDuration(
      logisticsData.value.departureTime,
      logisticsData.value.signTime,
    ),
  };
  HistoryRecords.value.unshift(newRecord);

  HistoryRecords.value = [...HistoryRecords.value];
};

// 【历史订单部分】
// 历史记录数据
const historyRecords = ref<HistoryRecord[]>([]);

const visibleMockRecords = computed(() => HistoryRecords.value.slice(0, 2));

// 历史记录（模拟数据）
const generateMockHistory = (): HistoryRecord[] => {
  const mockRecords: HistoryRecord[] = [
    {
      id: 'delivery-1001', //任务编号
      orderNumber: 'DR-2024-001', //订单编号
      date: new Date().toISOString(), //任务时间
      status: 'completed', //任务状态
      from: '北京仓库',
      to: '朝阳区配送点',
      duration: '2小时15分钟',
    },
    {
      id: 'delivery-1002',
      orderNumber: 'DR-2024-002',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1天前
      status: 'completed',
      from: '上海仓库',
      to: '浦东新区配送点',
      duration: '1小时45分钟',
    },
    {
      id: 'delivery-1003',
      orderNumber: 'DR-2024-003',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'failed',
      from: '广州仓库',
      to: '天河区配送点',
      duration: '3小时20分钟',
    },
    {
      id: 'delivery-1004',
      orderNumber: 'DR-2024-004',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      from: '深圳仓库',
      to: '南山区配送点',
      duration: '2小时30分钟',
    },
  ];

  return mockRecords;
};
const HistoryRecords = ref<HistoryRecord[]>(generateMockHistory());

// 响应式数据
const showAllRecords = ref(false);
const visibleRecords = computed(() => historyRecords.value.slice(0, 2));

const countdown = ref(0); // 初始化为0，由startCountdown函数动态计算
const countdownInterval = ref<NodeJS.Timeout | null>(null);

// 开始倒计时
const startCountdown = () => {
  // 如果订单已经到达或签收，不启动倒计时
  if (logisticsData.value.arrived || logisticsData.value.signed) {
    return;
  }

  if (countdownInterval.value) {
    clearInterval(countdownInterval.value);
  }

  // 动态计算剩余时间：从起飞时间到预计到达时间的差值
  if (
    logisticsData.value.departureTime &&
    logisticsData.value.estimatedArrival
  ) {
    const departureTime = new Date(logisticsData.value.departureTime);
    const estimatedArrival = new Date(logisticsData.value.estimatedArrival);
    const now = new Date();

    if (estimatedArrival > now) {
      const remainingMs = estimatedArrival.getTime() - now.getTime();
      countdown.value = Math.max(0, Math.floor(remainingMs / 1000));
    } else {
      countdown.value = 0;
    }
  } else {
    countdown.value = 0;
  }

  if (countdown.value > 0) {
    countdownInterval.value = setInterval(() => {
      countdown.value--;

      if (countdown.value <= 0) {
        clearInterval(countdownInterval.value!);
        countdownInterval.value = null;
        logisticsData.value.arrived = true;
        logisticsData.value.arrivalTime = new Date().toISOString();
        if (droneStatus.value) {
          droneStatus.value.status = 'IDLE';
        }
      }
    }, 1000);
  } else {
    logisticsData.value.arrived = true;
    logisticsData.value.arrivalTime = new Date().toISOString();
    if (droneStatus.value) {
      droneStatus.value.status = 'IDLE';
    }
  }
};

// 页面加载时启动倒计时
onMounted(() => {
  // 如果订单状态是运输中且未到达，自动开始倒计时
  if (
    logisticsData.value.departed &&
    !logisticsData.value.arrived &&
    !logisticsData.value.signed
  ) {
    startCountdown();
  }
});

// 组件卸载时清理定时器
onUnmounted(() => {
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value);
  }
});

// 签收
const handleSign = async () => {
  try {
    isSigning.value = true;
    const response = await submitSignConfirmation(props.droneId);

    logisticsData.value.signed = true;
    logisticsData.value.signTime = response.signTime;
    lastUpdated.value = new Date().toISOString();

    // 添加新的历史记录
    const newRecord: HistoryRecord = {
      id: `delivery-${Date.now()}`,
      orderNumber:
        orderData.value?.orderId ||
        `DR-${new Date().getFullYear()}-${Date.now()}`,
      date: new Date().toISOString(),
      status: 'completed',
      from: orderData.value?.from || '未知起点',
      to: orderData.value?.to || '未知终点',
      duration: calculateOrderDuration(
        logisticsData.value.departureTime,
        logisticsData.value.signTime,
      ),
    };

    HistoryRecords.value.unshift(newRecord);

    // 强制触发响应式更新
    HistoryRecords.value = [...HistoryRecords.value];

    message.success('签收成功');
  } catch (err) {
    message.error('签收提交失败');
    console.error('签收错误:', err);
  } finally {
    isSigning.value = false;
  }
};

// 初始化获取无人机数据
onMounted(async () => {
  try {
    await fetchData();
  } catch (error) {
    console.error('初始化数据失败:', error);
    // 如果API调用失败，使用模拟数据
    historyRecords.value = generateMockHistory();
  }
});

// 状态标签颜色
const getStatusTagColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'green';
    case 'failed':
      return 'red';
    default:
      return 'blue';
  }
};

// 状态标签文本
const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return '已完成';
    case 'failed':
      return '失败';
    default:
      return '进行中';
  }
};

// 添加评价相关数据
const ratingForm = ref({
  speed: 0,
  quality: 0,
  comment: '',
});

const submitting = ref(false);

// 提交评价方法
const handleRatingSubmit = async () => {
  try {
    submitting.value = true;
    await submitRating(props.droneId, ratingForm.value);

    message.success('评价提交成功');
    ratingForm.value = { speed: 0, quality: 0, comment: '' }; // 重置表单
  } catch (error) {
    message.error('评价提交失败');
    console.error('提交评价错误:', error);
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <div class="p-5">
    <div class="mb-5">
      <h2 class="mb-4 text-lg font-bold">无人机状态概览</h2>
      <div class="flex gap-4">
        <!-- 左侧列 -->
        <div class="flex flex-1 flex-col gap-4">
          <!-- 无人机追踪 -->
          <Card class="flex-1 shadow-sm">
            <div class="flex h-full flex-col">
              <h3 class="text-md mb-3 font-semibold">无人机追踪</h3>
              <div class="flex flex-1 items-center justify-center">
                <BaiduMap :order-data="orderData" height="250px" />
              </div>
              <div
                class="mt-3 rounded border-l-4 border-green-500 bg-gray-50 p-2"
              >
                <span class="text-sm text-gray-600">飞手：</span>
                <span class="text-sm font-medium text-green-600">{{
                  orderData?.pilotName || '张三'
                }}</span>
              </div>
            </div>
          </Card>

          <!-- 订单状态 -->
          <Card class="flex-1 shadow-sm">
            <div class="flex h-full flex-col">
              <h3 class="text-md mb-3 font-semibold">订单状态</h3>
              <div
                class="mb-3 rounded border-l-4 border-blue-500 bg-gray-50 p-2"
              >
                <span class="text-sm text-gray-600">当前订单：</span>
                <span class="text-sm font-medium text-blue-600">{{
                  orderData?.orderId || 'DR-2024-001'
                }}</span>
              </div>

              <div class="mb-4 flex-1">
                <Steps :current="statusStep" direction="vertical">
                  <Step
                    title="已起飞"
                    :description="formatTime(logisticsData.departureTime)"
                  />
                  <Step title="运输中" :description="`${remainingTimeText}`" />
                  <Step
                    title="已到达"
                    :description="
                      logisticsData.arrived
                        ? formatTime(logisticsData.arrivalTime)
                        : '等待到达'
                    "
                  />
                  <Step
                    title="已签收"
                    :status="logisticsData.signed ? 'finish' : 'wait'"
                    :description="
                      logisticsData.signed
                        ? formatTime(logisticsData.signTime)
                        : '等待签收'
                    "
                  />
                </Steps>
              </div>
            </div>
          </Card>
        </div>

        <!-- 中间列 -->
        <div class="flex flex-[2] flex-col gap-4">
          <!-- 无人机到达状态 -->
          <Card class="image-container flex-1 shadow-sm">
            <div class="flex h-full flex-col">
              <h3 class="text-md mb-3 font-semibold">无人机到达状态</h3>
              <div class="image-wrapper">
                <img
                  v-if="logisticsData.arrived"
                  :src="statusArrivedimg"
                  :alt="'到达图片'"
                  class="status-image"
                />
                <img
                  v-else
                  :src="statusDefaultimg"
                  :alt="'未到达图片'"
                  class="status-image"
                />
              </div>
            </div>
          </Card>

          <!-- 用户确认卡片 -->
          <Card class="h-[80px] shadow-sm">
            <div class="flex h-full items-center justify-between px-4">
              <span class="font-medium">
                {{ logisticsData.signed ? '已签收' : '等待签收' }}
              </span>

              <Button
                v-if="logisticsData.arrived && !logisticsData.signed"
                type="primary"
                :loading="isSigning"
                @click="handleSign"
              >
                <template #icon><CheckOutlined /></template>
                确认签收
              </Button>
              <Button v-else-if="!logisticsData.arrived" type="default">
                未到达
              </Button>

              <span v-else-if="!logisticsData.arrived" class="text-blue-500">
                剩余时间: {{ Math.floor(countdown / 60) }}分{{
                  countdown % 60
                }}秒
              </span>
              <div
                v-else-if="logisticsData.arrived && !logisticsData.signed"
                class="flex items-center gap-2"
              >
                <span class="text-orange-500">等待签收</span>
                <Button
                  type="primary"
                  size="small"
                  @click="handleSignConfirmation"
                  class="ml-2"
                >
                  确认签收
                </Button>
              </div>

              <span v-else-if="logisticsData.signed" class="text-green-500">
                签收时间: {{ formatTime(logisticsData.signTime) }}
              </span>
            </div>
          </Card>
        </div>

        <!-- 右侧列 -->
        <div class="flex flex-1 flex-col gap-4">
          <!-- 历史订单 -->
          <Card class="history-card">
            <div class="card-content">
              <h3 class="text-md mb-3 font-semibold">历史订单</h3>
              <div class="history-list-container">
                <div class="history-list">
                  <div
                    v-for="record in visibleMockRecords"
                    :key="record.id"
                    class="history-item"
                  >
                    <div class="mb-2 flex items-start justify-between">
                      <div class="flex flex-col">
                        <span class="mb-1 text-xs text-gray-500">{{
                          record.orderNumber
                        }}</span>
                        <span class="font-medium">{{
                          formatTime(record.date)
                        }}</span>
                      </div>
                      <a-tag :color="getStatusTagColor(record.status)">
                        {{ getStatusText(record.status) }}
                      </a-tag>
                    </div>
                    <div class="item-details">
                      <div class="route">
                        <span class="label">路线:</span>
                        {{ record.from }} → {{ record.to }}
                      </div>
                      <div class="duration">
                        <span class="label">耗时:</span>
                        {{ record.duration }}
                      </div>
                    </div>
                  </div>
                </div>
                <div class="view-all">
                  <a-button type="link" @click="showAllRecords = true">
                    查看全部 ({{ HistoryRecords.length }})
                  </a-button>
                </div>
              </div>
            </div>
          </Card>
          <Modal
            v-model:visible="showAllRecords"
            title="全部历史记录"
            width="800px"
            :footer="null"
          >
            <div class="full-history-list">
              <div
                v-for="record in HistoryRecords"
                :key="record.id"
                class="history-item"
              >
                <div class="mb-2 flex items-start justify-between">
                  <div class="flex flex-col">
                    <span class="mb-1 text-xs text-gray-500">{{
                      record.orderNumber
                    }}</span>
                    <span class="font-medium">{{
                      formatTime(record.date)
                    }}</span>
                  </div>
                  <a-tag :color="getStatusTagColor(record.status)">
                    {{ getStatusText(record.status) }}
                  </a-tag>
                </div>
                <div class="item-details">
                  <div class="route">
                    <span class="label">路线:</span>
                    {{ record.from }} → {{ record.to }}
                  </div>
                  <div class="duration">
                    <span class="label">耗时:</span>
                    {{ record.duration }}
                  </div>
                </div>
              </div>
            </div>
          </Modal>

          <!-- 订单评价 -->
          <Card class="rating-card flex-1 shadow-sm">
            <div class="flex h-full flex-col">
              <h3 class="text-md mb-3 font-semibold">订单评价</h3>

              <div class="rating-form-container">
                <div class="rating-item">
                  <label class="rating-label">配送速度评分:</label>
                  <div class="rating-input-group">
                    <Rate
                      v-model:value="ratingForm.speed"
                      allow-half
                      :tooltips="['很差', '较差', '一般', '良好', '很好']"
                    />
                    <span class="rating-text">
                      {{
                        ratingForm.speed
                          ? `${ratingForm.speed}星`
                          : '滑动点击评分'
                      }}
                    </span>
                  </div>
                </div>

                <div class="rating-item">
                  <label class="rating-label">服务质量评分:</label>
                  <div class="rating-input-group">
                    <Rate
                      v-model:value="ratingForm.quality"
                      allow-half
                      :tooltips="['很差', '较差', '一般', '良好', '很好']"
                    />
                    <span class="rating-text">
                      {{
                        ratingForm.quality
                          ? `${ratingForm.quality}星`
                          : '滑动点击评分'
                      }}
                    </span>
                  </div>
                </div>

                <div class="rating-item">
                  <label class="rating-label">评价内容（选填）:</label>
                  <Input.TextArea
                    v-model:value="ratingForm.comment"
                    placeholder="请写下您的使用体验和建议..."
                    :rows="3"
                    show-count
                    :maxlength="200"
                  />
                </div>

                <Button
                  type="primary"
                  class="submit-rating-btn"
                  :loading="submitting"
                  :disabled="ratingForm.speed === 0 || ratingForm.quality === 0"
                  @click="handleRatingSubmit"
                >
                  {{ submitting ? '提交中...' : '提交评价' }}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 自定义步骤条样式 */
:deep(.ant-steps-item-title) {
  font-size: 14px !important;
}
:deep(.ant-steps-item-description) {
  font-size: 12px !important;
}

.ant-card {
  border-radius: 8px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

/* 统计卡片样式 */
.ant-statistic-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 8px;
}

.ant-statistic-content {
  font-weight: 600;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .flex {
    flex-direction: column;
  }
}

.history-card {
  min-height: 300px;
  display: flex;
  flex-direction: column;
}

.history-list {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px; /* 给滚动条留空间 */
}

.history-item {
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  padding: 12px;
  margin-bottom: 8px;
  transition: all 0.2s;
}

.history-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

/* 确保滚动条可见 */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-thumb {
  background-color: #d9d9d9;
  border-radius: 3px;
}

.view-all {
  text-align: center;
  padding: 8px 0;
  border-top: 1px solid #f0f0f0;
  margin-top: 8px;
}

.full-history-list {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 8px;
}

.full-history-list .history-item {
  margin-bottom: 12px;
}

/* 图片容器样式 */
.image-container {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.image-wrapper {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  max-height: 80vh; /* 视口高度的30% */
}

.status-image {
  max-height: 100%;
  max-width: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  object-position: center;
}

/* 确保卡片内容区域正确布局 */
.ant-card-body {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

/* 评价表单样式 */
.rating-form-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rating-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rating-label {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.rating-input-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rating-text {
  color: #666;
  font-size: 12px;
}

.submit-rating-btn {
  margin-top: auto;
  align-self: flex-end;
}

:deep(.ant-rate) {
  font-size: 18px;
}

:deep(.ant-input) {
  border-radius: 6px;
}

:deep(.ant-btn) {
  border-radius: 6px;
  height: 36px;
  font-weight: 500;
}
</style>
