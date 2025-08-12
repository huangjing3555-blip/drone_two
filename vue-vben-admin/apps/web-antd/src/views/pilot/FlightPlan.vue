<template>
  <div class="pilot-flight-plan">
    <Page title="飞行计划" description="查看和制定您的飞行计划">
      <div class="flight-plan-container">
        <!-- 计划统计 -->
        <div class="stats-cards">
          <Card class="stat-card">
            <Statistic title="今日计划" :value="todayPlans.length" prefix="📅" />
          </Card>
          <Card class="stat-card">
            <Statistic title="本周计划" :value="weekPlans.length" prefix="📊" />
          </Card>
          <Card class="stat-card">
            <Statistic title="待执行" :value="pendingPlans.length" prefix="⏳" />
          </Card>
          <Card class="stat-card">
            <Statistic title="已完成" :value="completedPlans.length" prefix="✅" />
          </Card>
        </div>

        <!-- 飞行计划列表 -->
        <Card title="飞行计划" class="plan-list-card">
          <div class="plan-actions">
            <Button type="primary" @click="createPlan">
              <template #icon><PlusOutlined /></template>
              新建计划
            </Button>
            <Button @click="refreshPlans">
              <template #icon><ReloadOutlined /></template>
              刷新
            </Button>
          </div>

          <Table
            :columns="columns"
            :data-source="flightPlans"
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
              <template v-else-if="column.key === 'priority'">
                <Tag :color="getPriorityColor(record.priority)">
                  {{ getPriorityText(record.priority) }}
                </Tag>
              </template>
              <template v-else-if="column.key === 'action'">
                <Space>
                  <Button type="link" @click="viewPlanDetail(record)">
                    查看详情
                  </Button>
                  <Button 
                    v-if="record.status === 'pending'" 
                    type="primary" 
                    size="small"
                    @click="executePlan(record)"
                  >
                    执行计划
                  </Button>
                  <Button 
                    v-if="record.status === 'pending'" 
                    type="default" 
                    size="small"
                    @click="editPlan(record)"
                  >
                    编辑
                  </Button>
                </Space>
              </template>
            </template>
          </Table>
        </Card>
      </div>

      <!-- 计划详情模态框 -->
      <Modal
        v-model:open="planDetailVisible"
        title="飞行计划详情"
        width="800px"
        :footer="null"
      >
        <div v-if="selectedPlan" class="plan-detail">
          <Descriptions :column="2" bordered>
            <DescriptionsItem label="计划名称">{{ selectedPlan.name }}</DescriptionsItem>
            <DescriptionsItem label="状态">
              <Tag :color="getStatusColor(selectedPlan.status)">
                {{ getStatusText(selectedPlan.status) }}
              </Tag>
            </DescriptionsItem>
            <DescriptionsItem label="优先级">
              <Tag :color="getPriorityColor(selectedPlan.priority)">
                {{ getPriorityText(selectedPlan.priority) }}
              </Tag>
            </DescriptionsItem>
            <DescriptionsItem label="计划时间">{{ selectedPlan.planTime }}</DescriptionsItem>
            <DescriptionsItem label="起点" :span="2">{{ selectedPlan.startPoint }}</DescriptionsItem>
            <DescriptionsItem label="终点" :span="2">{{ selectedPlan.endPoint }}</DescriptionsItem>
            <DescriptionsItem label="预计飞行时间">{{ selectedPlan.estimatedTime }}分钟</DescriptionsItem>
            <DescriptionsItem label="预计距离">{{ selectedPlan.estimatedDistance }}km</DescriptionsItem>
            <DescriptionsItem label="计划描述" :span="2">{{ selectedPlan.description }}</DescriptionsItem>
            <DescriptionsItem label="天气条件" :span="2">{{ selectedPlan.weatherCondition }}</DescriptionsItem>
            <DescriptionsItem label="注意事项" :span="2">{{ selectedPlan.notes || '无' }}</DescriptionsItem>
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
  Modal, 
  Descriptions, 
  DescriptionsItem,
  Statistic,
  message
} from 'ant-design-vue';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons-vue';
import { Page } from '@vben/common-ui';

interface FlightPlan {
  id: string;
  name: string;
  status: 'pending' | 'executing' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  planTime: string;
  startPoint: string;
  endPoint: string;
  estimatedTime: number;
  estimatedDistance: number;
  description: string;
  weatherCondition: string;
  notes?: string;
}

const loading = ref(false);
const planDetailVisible = ref(false);
const selectedPlan = ref<FlightPlan | null>(null);

// 模拟飞行计划数据
const flightPlans = ref<FlightPlan[]>([
  {
    id: '1',
    name: '快递配送计划-001',
    status: 'pending',
    priority: 'high',
    planTime: '2024-01-16 09:00:00',
    startPoint: '仓库A (116.397, 39.916)',
    endPoint: '客户B (116.407, 39.926)',
    estimatedTime: 25,
    estimatedDistance: 2.5,
    description: '重要包裹配送计划',
    weatherCondition: '晴天，风力3级以下',
    notes: '注意避开禁飞区域'
  },
  {
    id: '2',
    name: '快递配送计划-002',
    status: 'executing',
    priority: 'medium',
    planTime: '2024-01-16 10:30:00',
    startPoint: '仓库A (116.397, 39.916)',
    endPoint: '客户C (116.387, 39.906)',
    estimatedTime: 20,
    estimatedDistance: 1.8,
    description: '常规配送计划',
    weatherCondition: '多云，风力2级',
    notes: '标准飞行路线'
  },
  {
    id: '3',
    name: '快递配送计划-003',
    status: 'completed',
    priority: 'low',
    planTime: '2024-01-15 14:00:00',
    startPoint: '仓库A (116.397, 39.916)',
    endPoint: '客户D (116.417, 39.936)',
    estimatedTime: 30,
    estimatedDistance: 3.2,
    description: '已完成的任务计划',
    weatherCondition: '晴天，风力1级',
    notes: '任务顺利完成'
  }
]);

const columns = [
  {
    title: '计划名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: '优先级',
    dataIndex: 'priority',
    key: 'priority',
  },
  {
    title: '计划时间',
    dataIndex: 'planTime',
    key: 'planTime',
  },
  {
    title: '预计时间',
    dataIndex: 'estimatedTime',
    key: 'estimatedTime',
    customRender: ({ text }: { text: number }) => `${text}分钟`,
  },
  {
    title: '预计距离',
    dataIndex: 'estimatedDistance',
    key: 'estimatedDistance',
    customRender: ({ text }: { text: number }) => `${text}km`,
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
const todayPlans = computed(() => {
  const today = new Date().toISOString().split('T')[0];
  return flightPlans.value.filter(plan => plan.planTime && typeof plan.planTime === 'string' && plan.planTime.startsWith(today || ''));
});

const weekPlans = computed(() => {
  const now = new Date();
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
  const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  return flightPlans.value.filter(plan => {
    const planDate = new Date(plan.planTime);
    return planDate >= weekStart && planDate < weekEnd;
  });
});

const pendingPlans = computed(() => flightPlans.value.filter(plan => plan.status === 'pending'));
const completedPlans = computed(() => flightPlans.value.filter(plan => plan.status === 'completed'));

// 方法
const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    pending: 'orange',
    executing: 'blue',
    completed: 'green',
    cancelled: 'red'
  };
  return colors[status] || 'default';
};

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待执行',
    executing: '执行中',
    completed: '已完成',
    cancelled: '已取消'
  };
  return texts[status] || status;
};

const getPriorityColor = (priority: string) => {
  const colors: Record<string, string> = {
    low: 'green',
    medium: 'orange',
    high: 'red'
  };
  return colors[priority] || 'default';
};

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高'
  };
  return texts[priority] || priority;
};

const refreshPlans = async () => {
  loading.value = true;
  try {
    // 这里应该调用API获取飞行计划数据
    await new Promise(resolve => setTimeout(resolve, 1000));
    message.success('飞行计划已刷新');
  } catch (error) {
    message.error('刷新失败');
  } finally {
    loading.value = false;
  }
};

const createPlan = () => {
  message.info('新建计划功能开发中...');
};

const viewPlanDetail = (plan: FlightPlan) => {
  selectedPlan.value = plan;
  planDetailVisible.value = true;
};

const executePlan = async (plan: FlightPlan) => {
  try {
    plan.status = 'executing';
    message.success(`${plan.name} 开始执行`);
  } catch (error) {
    message.error('执行失败');
  }
};

const editPlan = (plan: FlightPlan) => {
  message.info('编辑计划功能开发中...');
};

onMounted(() => {
  refreshPlans();
});
</script>

<style scoped>
.pilot-flight-plan {
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e3f2fd 100%);
  min-height: 100vh;
  width: 100%;
}

.flight-plan-container {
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

.plan-list-card {
  background: #ffffff;
  border: 2px solid #90caf9;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.08);
  border-radius: 16px;
  padding: 20px;
}

.plan-actions {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  align-items: center;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e3f2fd;
  border-radius: 12px;
}

.plan-detail {
  padding: 20px 0;
}
</style>
