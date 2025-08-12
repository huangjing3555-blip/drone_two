<template>
  <div class="pilot-flight-records">
    <Page title="飞行记录" description="查看您的历史飞行记录">
      <div class="flight-records-container">
        <!-- 统计卡片 -->
        <div class="stats-cards">
          <Card class="stat-card">
            <Statistic title="总飞行次数" :value="totalFlights" prefix="📊" />
          </Card>
          <Card class="stat-card">
            <Statistic title="总飞行时间" :value="totalFlightTime" suffix="小时" prefix="⏱️" />
          </Card>
          <Card class="stat-card">
            <Statistic title="总飞行距离" :value="totalDistance" suffix="km" prefix="📏" />
          </Card>
          <Card class="stat-card">
            <Statistic title="平均评分" :value="averageRating" suffix="分" prefix="⭐" />
          </Card>
        </div>

        <!-- 飞行记录列表 -->
        <Card title="飞行记录" class="records-card">
          <div class="records-filters">
            <DatePicker.RangePicker 
              v-model:value="dateRange" 
              :placeholder="['开始日期', '结束日期']"
              style="width: 250px"
            />
            <Select v-model:value="filterStatus" placeholder="筛选状态" style="width: 150px">
              <Select.Option value="">全部</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
              <Select.Option value="cancelled">已取消</Select.Option>
              <Select.Option value="failed">失败</Select.Option>
            </Select>
            <Button type="primary" @click="searchRecords">
              <template #icon><SearchOutlined /></template>
              搜索
            </Button>
            <Button @click="resetFilters">
              <template #icon><ReloadOutlined /></template>
              重置
            </Button>
          </div>

          <Table
            :columns="columns"
            :data-source="filteredRecords"
            :loading="loading"
            :pagination="pagination"
            row-key="id"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'status'">
                <Tag :color="getStatusColor(record.status)">
                  {{ getStatusText(record.status) }}
                </Tag>
              </template>
              <template v-else-if="column.key === 'rating'">
                <Rate :value="record.rating" disabled />
              </template>
              <template v-else-if="column.key === 'action'">
                <Space>
                  <Button type="link" @click="viewRecordDetail(record)">
                    查看详情
                  </Button>
                  <Button type="link" @click="downloadReport(record)">
                    下载报告
                  </Button>
                </Space>
              </template>
            </template>
          </Table>
        </Card>
      </div>

      <!-- 飞行记录详情模态框 -->
      <Modal
        v-model:open="recordDetailVisible"
        title="飞行记录详情"
        width="800px"
        :footer="null"
      >
        <div v-if="selectedRecord" class="record-detail">
          <Descriptions :column="2" bordered>
            <DescriptionsItem label="飞行任务">{{ selectedRecord.taskName }}</DescriptionsItem>
            <DescriptionsItem label="状态">
              <Tag :color="getStatusColor(selectedRecord.status)">
                {{ getStatusText(selectedRecord.status) }}
              </Tag>
            </DescriptionsItem>
            <DescriptionsItem label="开始时间">{{ selectedRecord.startTime }}</DescriptionsItem>
            <DescriptionsItem label="结束时间">{{ selectedRecord.endTime }}</DescriptionsItem>
            <DescriptionsItem label="飞行时长">{{ selectedRecord.duration }}分钟</DescriptionsItem>
            <DescriptionsItem label="飞行距离">{{ selectedRecord.distance }}km</DescriptionsItem>
            <DescriptionsItem label="起点" :span="2">{{ selectedRecord.startPoint }}</DescriptionsItem>
            <DescriptionsItem label="终点" :span="2">{{ selectedRecord.endPoint }}</DescriptionsItem>
            <DescriptionsItem label="平均高度">{{ selectedRecord.avgAltitude }}m</DescriptionsItem>
            <DescriptionsItem label="平均速度">{{ selectedRecord.avgSpeed }}m/s</DescriptionsItem>
            <DescriptionsItem label="评分">
              <Rate :value="selectedRecord.rating" disabled />
            </DescriptionsItem>
            <DescriptionsItem label="备注" :span="2">{{ selectedRecord.notes || '无' }}</DescriptionsItem>
          </Descriptions>
        </div>
      </Modal>
    </Page>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { 
  Card, 
  Table, 
  Button, 
  Tag, 
  Space, 
  Select, 
  Modal, 
  Descriptions, 
  DescriptionsItem,
  Statistic,
  DatePicker,
  Rate,
  message
} from 'ant-design-vue';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons-vue';
import { Page } from '@vben/common-ui';

interface FlightRecord {
  id: string;
  taskName: string;
  status: 'completed' | 'cancelled' | 'failed';
  startTime: string;
  endTime: string;
  duration: number;
  distance: number;
  startPoint: string;
  endPoint: string;
  avgAltitude: number;
  avgSpeed: number;
  rating: number;
  notes?: string;
}

const loading = ref(false);
const dateRange = ref<[string, string] | undefined>(undefined);
const filterStatus = ref('');
const recordDetailVisible = ref(false);
const selectedRecord = ref<FlightRecord | null>(null);

// 模拟飞行记录数据
const flightRecords = ref<FlightRecord[]>([
  {
    id: '1',
    taskName: '快递配送任务-001',
    status: 'completed',
    startTime: '2024-01-15 10:30:00',
    endTime: '2024-01-15 10:55:00',
    duration: 25,
    distance: 2.5,
    startPoint: '仓库A (116.397, 39.916)',
    endPoint: '客户B (116.407, 39.926)',
    avgAltitude: 120,
    avgSpeed: 15,
    rating: 5,
    notes: '任务顺利完成，客户满意'
  },
  {
    id: '2',
    taskName: '快递配送任务-002',
    status: 'completed',
    startTime: '2024-01-14 14:20:00',
    endTime: '2024-01-14 14:40:00',
    duration: 20,
    distance: 1.8,
    startPoint: '仓库A (116.397, 39.916)',
    endPoint: '客户C (116.387, 39.906)',
    avgAltitude: 100,
    avgSpeed: 12,
    rating: 4,
    notes: '天气良好，飞行平稳'
  },
  {
    id: '3',
    taskName: '快递配送任务-003',
    status: 'cancelled',
    startTime: '2024-01-13 09:00:00',
    endTime: '2024-01-13 09:05:00',
    duration: 5,
    distance: 0.2,
    startPoint: '仓库A (116.397, 39.916)',
    endPoint: '客户D (116.417, 39.936)',
    avgAltitude: 50,
    avgSpeed: 8,
    rating: 0,
    notes: '因天气原因取消任务'
  }
]);

const columns = [
  {
    title: '任务名称',
    dataIndex: 'taskName',
    key: 'taskName',
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: '开始时间',
    dataIndex: 'startTime',
    key: 'startTime',
  },
  {
    title: '飞行时长',
    dataIndex: 'duration',
    key: 'duration',
    customRender: ({ text }: { text: number }) => `${text}分钟`,
  },
  {
    title: '飞行距离',
    dataIndex: 'distance',
    key: 'distance',
    customRender: ({ text }: { text: number }) => `${text}km`,
  },
  {
    title: '评分',
    dataIndex: 'rating',
    key: 'rating',
  },
  {
    title: '操作',
    key: 'action',
  },
];

const pagination = {
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
};

// 计算属性
const totalFlights = computed(() => flightRecords.value.length);
const totalFlightTime = computed(() => 
  Math.round(flightRecords.value.reduce((sum, record) => sum + record.duration, 0) / 60 * 10) / 10
);
const totalDistance = computed(() => 
  Math.round(flightRecords.value.reduce((sum, record) => sum + record.distance, 0) * 10) / 10
);
const averageRating = computed(() => {
  const completedRecords = flightRecords.value.filter(record => record.status === 'completed');
  if (completedRecords.length === 0) return 0;
  return Math.round(completedRecords.reduce((sum, record) => sum + record.rating, 0) / completedRecords.length * 10) / 10;
});

const filteredRecords = computed(() => {
  let records = flightRecords.value;
  
  if (filterStatus.value) {
    records = records.filter(record => record.status === filterStatus.value);
  }
  
  if (dateRange.value) {
    const [startDate, endDate] = dateRange.value;
    records = records.filter(record => {
      const recordDate = new Date(record.startTime);
      return recordDate >= new Date(startDate) && recordDate <= new Date(endDate);
    });
  }
  
  return records;
});

// 方法
const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    completed: 'green',
    cancelled: 'orange',
    failed: 'red'
  };
  return colors[status] || 'default';
};

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    completed: '已完成',
    cancelled: '已取消',
    failed: '失败'
  };
  return texts[status] || status;
};

const searchRecords = async () => {
  loading.value = true;
  try {
    // 这里应该调用API搜索飞行记录
    await new Promise(resolve => setTimeout(resolve, 1000));
    message.success('搜索完成');
  } catch (error) {
    message.error('搜索失败');
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  dateRange.value = undefined;
  filterStatus.value = '';
  searchRecords();
};

const viewRecordDetail = (record: FlightRecord) => {
  selectedRecord.value = record;
  recordDetailVisible.value = true;
};

const downloadReport = async (record: FlightRecord) => {
  try {
    // 这里应该调用API下载飞行报告
    message.success(`${record.taskName} 的报告下载中...`);
  } catch (error) {
    message.error('下载失败');
  }
};

onMounted(() => {
  searchRecords();
});
</script>

<style scoped>
.pilot-flight-records {
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e3f2fd 100%);
  min-height: 100vh;
  width: 100%;
}

.flight-records-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  background: #ffffff;
  border: 2px solid #90caf9;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.08);
  border-radius: 16px;
  padding: 20px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #00838f 0%, #26a69a 100%);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.15);
  border-color: #64b5f6;
}

.records-card {
  background: #ffffff;
  border: 2px solid #90caf9;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.08);
  border-radius: 16px;
  padding: 20px;
}

.records-filters {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  align-items: center;
  flex-wrap: wrap;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e3f2fd;
  border-radius: 12px;
}

.record-detail {
  padding: 20px 0;
}
</style>
