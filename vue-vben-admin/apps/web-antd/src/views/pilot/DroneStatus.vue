<template>
  <div class="pilot-drone-status">
    <Page title="无人机状态" description="监控您的无人机实时状态">
      <div class="drone-status-container">
        <!-- 状态概览卡片 -->
        <div class="stats-cards">
          <Card class="stat-card">
            <Statistic title="在线无人机" :value="onlineDrones.length" prefix="🟢" />
          </Card>
          <Card class="stat-card">
            <Statistic title="离线无人机" :value="offlineDrones.length" prefix="🔴" />
          </Card>
          <Card class="stat-card">
            <Statistic title="飞行中" :value="flyingDrones.length" prefix="🚁" />
          </Card>
          <Card class="stat-card">
            <Statistic title="待机中" :value="idleDrones.length" prefix="⏸️" />
          </Card>
        </div>

        <!-- 无人机列表 -->
        <Card title="无人机列表" class="drone-list-card">
          <div class="drone-filters">
            <Select v-model:value="filterStatus" placeholder="筛选状态" style="width: 150px">
              <Select.Option value="">全部</Select.Option>
              <Select.Option value="online">在线</Select.Option>
              <Select.Option value="offline">离线</Select.Option>
              <Select.Option value="flying">飞行中</Select.Option>
              <Select.Option value="idle">待机</Select.Option>
            </Select>
            <Button type="primary" @click="refreshDrones">
              <template #icon><ReloadOutlined /></template>
              刷新
            </Button>
          </div>

          <div class="drone-grid">
            <Card 
              v-for="drone in filteredDrones" 
              :key="drone.id" 
              class="drone-card"
              :class="{ 'drone-offline': drone.status === 'offline' }"
            >
              <div class="drone-header">
                <div class="drone-name">{{ drone.name }}</div>
                <Tag :color="getStatusColor(drone.status)">
                  {{ getStatusText(drone.status) }}
                </Tag>
              </div>
              
              <div class="drone-info">
                <div class="info-item">
                  <span class="label">电池电量:</span>
                  <Progress 
                    :percent="drone.battery" 
                    :status="getBatteryStatus(drone.battery)"
                    size="small"
                  />
                </div>
                <div class="info-item">
                  <span class="label">信号强度:</span>
                  <Progress 
                    :percent="drone.signal" 
                    :status="getSignalStatus(drone.signal)"
                    size="small"
                  />
                </div>
                <div class="info-item">
                  <span class="label">高度:</span>
                  <span>{{ drone.altitude }}m</span>
                </div>
                <div class="info-item">
                  <span class="label">速度:</span>
                  <span>{{ drone.speed }}m/s</span>
                </div>
                <div class="info-item">
                  <span class="label">位置:</span>
                  <span>{{ drone.location }}</span>
                </div>
              </div>

              <div class="drone-actions">
                <Button 
                  v-if="drone.status === 'idle'" 
                  type="primary" 
                  size="small"
                  @click="controlDrone(drone, 'takeoff')"
                >
                  起飞
                </Button>
                <Button 
                  v-if="drone.status === 'flying'" 
                  type="default" 
                  size="small"
                  @click="controlDrone(drone, 'land')"
                >
                  降落
                </Button>
                <Button 
                  type="link" 
                  size="small"
                  @click="viewDroneDetail(drone)"
                >
                  详情
                </Button>
              </div>
            </Card>
          </div>
        </Card>
      </div>

      <!-- 无人机详情模态框 -->
      <Modal
        v-model:open="droneDetailVisible"
        title="无人机详情"
        width="600px"
        :footer="null"
      >
        <div v-if="selectedDrone" class="drone-detail">
          <Descriptions :column="2" bordered>
            <DescriptionsItem label="无人机名称">{{ selectedDrone.name }}</DescriptionsItem>
            <DescriptionsItem label="状态">
              <Tag :color="getStatusColor(selectedDrone.status)">
                {{ getStatusText(selectedDrone.status) }}
              </Tag>
            </DescriptionsItem>
            <DescriptionsItem label="电池电量">{{ selectedDrone.battery }}%</DescriptionsItem>
            <DescriptionsItem label="信号强度">{{ selectedDrone.signal }}%</DescriptionsItem>
            <DescriptionsItem label="高度">{{ selectedDrone.altitude }}m</DescriptionsItem>
            <DescriptionsItem label="速度">{{ selectedDrone.speed }}m/s</DescriptionsItem>
            <DescriptionsItem label="位置" :span="2">{{ selectedDrone.location }}</DescriptionsItem>
            <DescriptionsItem label="最后更新" :span="2">{{ selectedDrone.lastUpdate }}</DescriptionsItem>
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
  Button, 
  Tag, 
  Select, 
  Modal, 
  Descriptions, 
  DescriptionsItem,
  Statistic,
  Progress,
  message
} from 'ant-design-vue';
import { ReloadOutlined } from '@ant-design/icons-vue';
import { Page } from '@vben/common-ui';

interface Drone {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'flying' | 'idle';
  battery: number;
  signal: number;
  altitude: number;
  speed: number;
  location: string;
  lastUpdate: string;
}

const loading = ref(false);
const filterStatus = ref('');
const droneDetailVisible = ref(false);
const selectedDrone = ref<Drone | null>(null);

// 模拟无人机数据
const drones = ref<Drone[]>([
  {
    id: '1',
    name: '无人机-001',
    status: 'flying',
    battery: 85,
    signal: 92,
    altitude: 120,
    speed: 15,
    location: '116.397, 39.916',
    lastUpdate: '2024-01-15 10:30:00'
  },
  {
    id: '2',
    name: '无人机-002',
    status: 'idle',
    battery: 95,
    signal: 88,
    altitude: 0,
    speed: 0,
    location: '116.407, 39.926',
    lastUpdate: '2024-01-15 10:29:00'
  },
  {
    id: '3',
    name: '无人机-003',
    status: 'offline',
    battery: 0,
    signal: 0,
    altitude: 0,
    speed: 0,
    location: '未知',
    lastUpdate: '2024-01-15 10:25:00'
  }
]);

// 计算属性
const onlineDrones = computed(() => drones.value.filter(drone => drone.status === 'online' || drone.status === 'flying' || drone.status === 'idle'));
const offlineDrones = computed(() => drones.value.filter(drone => drone.status === 'offline'));
const flyingDrones = computed(() => drones.value.filter(drone => drone.status === 'flying'));
const idleDrones = computed(() => drones.value.filter(drone => drone.status === 'idle'));

const filteredDrones = computed(() => {
  if (!filterStatus.value) return drones.value;
  return drones.value.filter(drone => drone.status === filterStatus.value);
});

// 方法
const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    online: 'green',
    offline: 'red',
    flying: 'blue',
    idle: 'orange'
  };
  return colors[status] || 'default';
};

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    online: '在线',
    offline: '离线',
    flying: '飞行中',
    idle: '待机'
  };
  return texts[status] || status;
};

const getBatteryStatus = (battery: number) => {
  if (battery < 20) return 'exception';
  if (battery < 50) return 'normal';
  return 'success';
};

const getSignalStatus = (signal: number) => {
  if (signal < 30) return 'exception';
  if (signal < 70) return 'normal';
  return 'success';
};

const refreshDrones = async () => {
  loading.value = true;
  try {
    // 这里应该调用API获取无人机数据
    await new Promise(resolve => setTimeout(resolve, 1000));
    message.success('无人机状态已刷新');
  } catch (error) {
    message.error('刷新失败');
  } finally {
    loading.value = false;
  }
};

const viewDroneDetail = (drone: Drone) => {
  selectedDrone.value = drone;
  droneDetailVisible.value = true;
};

const controlDrone = async (drone: Drone, action: string) => {
  try {
    if (action === 'takeoff') {
      drone.status = 'flying';
      message.success(`${drone.name} 已起飞`);
    } else if (action === 'land') {
      drone.status = 'idle';
      message.success(`${drone.name} 已降落`);
    }
  } catch (error) {
    message.error('操作失败');
  }
};

onMounted(() => {
  refreshDrones();
});
</script>

<style scoped>
.pilot-drone-status {
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e3f2fd 100%);
  min-height: 100vh;
  width: 100%;
}

.drone-status-container {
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

.drone-list-card {
  background: #ffffff;
  border: 2px solid #90caf9;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.08);
  border-radius: 16px;
  padding: 20px;
}

.drone-filters {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  align-items: center;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e3f2fd;
  border-radius: 12px;
}

.drone-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.drone-card {
  transition: all 0.3s ease;
  background: #ffffff;
  border: 1px solid #e3f2fd;
  box-shadow: 0 2px 8px rgba(33, 150, 243, 0.06);
  border-radius: 12px;
  padding: 16px;
}

.drone-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.1);
  border-color: #90caf9;
}

.drone-card.drone-offline {
  opacity: 0.7;
  background: #fafafa;
}

.drone-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.drone-name {
  font-weight: 600;
  font-size: 16px;
  color: #262626;
}

.drone-info {
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 12px 16px;
  background: #ffffff;
  border: 1px solid #e3f2fd;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.info-item:hover {
  background: #f8f9fa;
  border-color: #90caf9;
}

.info-item .label {
  font-weight: 500;
  min-width: 80px;
  color: #8c8c8c;
}

.drone-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.drone-detail {
  padding: 20px 0;
}
</style>
