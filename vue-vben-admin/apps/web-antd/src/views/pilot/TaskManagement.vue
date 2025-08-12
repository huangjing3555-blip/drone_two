<template>
  <div class="pilot-task-management">
    <Page title="任务管理" description="管理您的飞行任务">
      <div class="task-management-container">
        <!-- 任务统计卡片 -->
        <div class="stats-cards">
          <Card class="stat-card">
            <Statistic title="待处理任务" :value="pendingTasks.length" prefix="📋" />
          </Card>
          <Card class="stat-card">
            <Statistic title="进行中任务" :value="activeTasks.length" prefix="🚁" />
          </Card>
          <Card class="stat-card">
            <Statistic title="已完成任务" :value="completedTasks.length" prefix="✅" />
          </Card>
        </div>

        <!-- 任务列表 -->
        <Card title="任务列表" class="task-list-card">
          <div class="task-filters">
            <Select v-model:value="filterStatus" placeholder="筛选状态" style="width: 150px">
              <Select.Option value="">全部</Select.Option>
              <Select.Option value="pending">待处理</Select.Option>
              <Select.Option value="active">进行中</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
            </Select>
            <Button type="primary" @click="refreshTasks">
              <template #icon><ReloadOutlined /></template>
              刷新
            </Button>
          </div>

          <Table
            :columns="columns"
            :data-source="filteredTasks"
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
                  <Button type="link" @click="viewTaskDetail(record)">
                    查看详情
                  </Button>
                  <Button 
                    v-if="record.status === 'pending'" 
                    type="primary" 
                    @click="acceptTask(record)"
                  >
                    接受任务
                  </Button>
                  <Button 
                    v-if="record.status === 'active'" 
                    type="default" 
                    @click="startTask(record)"
                  >
                    开始执行
                  </Button>
                </Space>
              </template>
            </template>
          </Table>
        </Card>
      </div>

      <!-- 任务详情模态框 -->
      <Modal
        v-model:open="taskDetailVisible"
        title="任务详情"
        width="800px"
        :footer="null"
      >
        <div v-if="selectedTask" class="task-detail">
          <Descriptions :column="2" bordered>
            <DescriptionsItem label="任务名称">{{ selectedTask.name }}</DescriptionsItem>
            <DescriptionsItem label="任务状态">
              <Tag :color="getStatusColor(selectedTask.status)">
                {{ getStatusText(selectedTask.status) }}
              </Tag>
            </DescriptionsItem>
            <DescriptionsItem label="优先级">
              <Tag :color="getPriorityColor(selectedTask.priority)">
                {{ getPriorityText(selectedTask.priority) }}
              </Tag>
            </DescriptionsItem>
            <DescriptionsItem label="创建时间">{{ selectedTask.createTime }}</DescriptionsItem>
            <DescriptionsItem label="起点坐标" :span="2">{{ selectedTask.startPoint }}</DescriptionsItem>
            <DescriptionsItem label="终点坐标" :span="2">{{ selectedTask.endPoint }}</DescriptionsItem>
            <DescriptionsItem label="任务描述" :span="2">{{ selectedTask.description }}</DescriptionsItem>
            <DescriptionsItem label="预计飞行时间">{{ selectedTask.estimatedTime }}分钟</DescriptionsItem>
            <DescriptionsItem label="预计距离">{{ selectedTask.estimatedDistance }}km</DescriptionsItem>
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
  message
} from 'ant-design-vue';
import { ReloadOutlined } from '@ant-design/icons-vue';
import { Page } from '@vben/common-ui';

interface Task {
  id: string;
  name: string;
  status: 'pending' | 'active' | 'completed';
  priority: 'low' | 'medium' | 'high';
  createTime: string;
  startPoint: string;
  endPoint: string;
  description: string;
  estimatedTime: number;
  estimatedDistance: number;
}

const loading = ref(false);
const filterStatus = ref('');
const taskDetailVisible = ref(false);
const selectedTask = ref<Task | null>(null);

// 模拟任务数据
const tasks = ref<Task[]>([
  {
    id: '1',
    name: '快递配送任务-001',
    status: 'pending',
    priority: 'high',
    createTime: '2024-01-15 10:30:00',
    startPoint: '仓库A (116.397, 39.916)',
    endPoint: '客户B (116.407, 39.926)',
    description: '配送重要包裹，需要及时送达',
    estimatedTime: 25,
    estimatedDistance: 2.5
  },
  {
    id: '2',
    name: '快递配送任务-002',
    status: 'active',
    priority: 'medium',
    createTime: '2024-01-15 09:15:00',
    startPoint: '仓库A (116.397, 39.916)',
    endPoint: '客户C (116.387, 39.906)',
    description: '常规配送任务',
    estimatedTime: 20,
    estimatedDistance: 1.8
  },
  {
    id: '3',
    name: '快递配送任务-003',
    status: 'completed',
    priority: 'low',
    createTime: '2024-01-15 08:00:00',
    startPoint: '仓库A (116.397, 39.916)',
    endPoint: '客户D (116.417, 39.936)',
    description: '已完成的任务',
    estimatedTime: 30,
    estimatedDistance: 3.2
  }
]);

const columns = [
  {
    title: '任务名称',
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
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
  },
  {
    title: '预计时间',
    dataIndex: 'estimatedTime',
    key: 'estimatedTime',
    customRender: ({ text }: { text: number }) => `${text}分钟`,
  },
  {
    title: '操作',
    key: 'action',
  },
];

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
});

// 计算属性
const pendingTasks = computed(() => tasks.value.filter((task: Task) => task.status === 'pending'));
const activeTasks = computed(() => tasks.value.filter((task: Task) => task.status === 'active'));
const completedTasks = computed(() => tasks.value.filter((task: Task) => task.status === 'completed'));

const filteredTasks = computed(() => {
  if (!filterStatus.value) return tasks.value;
  return tasks.value.filter((task: Task) => task.status === filterStatus.value);
});

// 方法
const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    pending: 'orange',
    active: 'blue',
    completed: 'green'
  };
  return colors[status] || 'default';
};

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    active: '进行中',
    completed: '已完成'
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

const refreshTasks = async () => {
  loading.value = true;
  try {
    // 这里应该调用API获取任务数据
    await new Promise(resolve => setTimeout(resolve, 1000));
    message.success('任务列表已刷新');
  } catch (error) {
    message.error('刷新失败');
  } finally {
    loading.value = false;
  }
};

const viewTaskDetail = (task: Task) => {
  selectedTask.value = task;
  taskDetailVisible.value = true;
};

const acceptTask = async (task: Task) => {
  try {
    // 这里应该调用API接受任务
    task.status = 'active';
    message.success('任务已接受');
  } catch (error) {
    message.error('接受任务失败');
  }
};

const startTask = async (task: Task) => {
  try {
    // 这里应该调用API开始执行任务
    message.success('任务已开始执行');
  } catch (error) {
    message.error('开始任务失败');
  }
};

onMounted(() => {
  refreshTasks();
});
</script>

<style scoped>
.pilot-task-management {
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e3f2fd 100%);
  min-height: 100vh;
  width: 100%;
}

.task-management-container {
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

.task-list-card {
  background: #ffffff;
  border: 2px solid #90caf9;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.08);
  border-radius: 16px;
  padding: 20px;
}

.task-filters {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  align-items: center;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e3f2fd;
  border-radius: 12px;
}

.task-detail {
  padding: 20px 0;
}
</style>
