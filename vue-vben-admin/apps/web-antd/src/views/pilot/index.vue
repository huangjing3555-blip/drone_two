<template>
  <div class="pilot-dashboard">
    <PageWrapper title="飞手工作台" content="欢迎使用无人机物流管理系统">
      <div class="dashboard-container">
        <!-- 欢迎卡片 -->
        <Card class="welcome-card">
          <div class="welcome-content">
            <div class="welcome-text">
              <h2>欢迎回来，{{ userInfo.name }}！</h2>
              <p>今天是 {{ currentDate }}，祝您飞行愉快！</p>
            </div>
            <div class="welcome-avatar">
              <Avatar :size="64" :src="userInfo.avatar">
                {{ userInfo.name.charAt(0) }}
              </Avatar>
            </div>
          </div>
        </Card>

        <!-- 快速操作 -->
        <div class="quick-actions">
          <Card title="快速操作" class="actions-card">
            <div class="actions-grid">
              <div class="action-item" @click="navigateTo('/pilot/task-management')">
                <div class="action-icon">📋</div>
                <div class="action-text">任务管理</div>
              </div>
              <div class="action-item" @click="navigateTo('/pilot/drone-status')">
                <div class="action-icon">🚁</div>
                <div class="action-text">无人机状态</div>
              </div>
              <div class="action-item" @click="navigateTo('/pilot/flight-records')">
                <div class="action-icon">📊</div>
                <div class="action-text">飞行记录</div>
              </div>
              <div class="action-item" @click="navigateTo('/pilot/communication')">
                <div class="action-icon">💬</div>
                <div class="action-text">实时通信</div>
              </div>
            </div>
          </Card>
        </div>

        <!-- 今日概览 -->
        <div class="overview-section">
          <Card title="今日概览" class="overview-card">
            <div class="overview-grid">
              <div class="overview-item">
                <div class="overview-number">{{ todayStats.tasks }}</div>
                <div class="overview-label">今日任务</div>
              </div>
              <div class="overview-item">
                <div class="overview-number">{{ todayStats.completed }}</div>
                <div class="overview-label">已完成</div>
              </div>
              <div class="overview-item">
                <div class="overview-number">{{ todayStats.flightTime }}</div>
                <div class="overview-label">飞行时长(小时)</div>
              </div>
              <div class="overview-item">
                <div class="overview-number">{{ todayStats.distance }}</div>
                <div class="overview-label">飞行距离(km)</div>
              </div>
            </div>
          </Card>
        </div>

        <!-- 最近任务 -->
        <div class="recent-tasks">
          <Card title="最近任务" class="tasks-card">
            <div class="task-list">
              <div 
                v-for="task in recentTasks" 
                :key="task.id"
                class="task-item"
                @click="viewTask(task)"
              >
                <div class="task-info">
                  <div class="task-name">{{ task.name }}</div>
                  <div class="task-time">{{ task.time }}</div>
                </div>
                <div class="task-status">
                  <Tag :color="getStatusColor(task.status)">
                    {{ getStatusText(task.status) }}
                  </Tag>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </PageWrapper>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Card, Avatar, Tag } from 'ant-design-vue';
import { PageWrapper } from '@vben/layouts';

interface UserInfo {
  name: string;
  avatar?: string;
}

interface TodayStats {
  tasks: number;
  completed: number;
  flightTime: number;
  distance: number;
}

interface RecentTask {
  id: string;
  name: string;
  time: string;
  status: 'pending' | 'active' | 'completed';
}

const router = useRouter();

// 用户信息
const userInfo = ref<UserInfo>({
  name: '张三'
});

// 今日统计
const todayStats = ref<TodayStats>({
  tasks: 8,
  completed: 6,
  flightTime: 4.5,
  distance: 25.6
});

// 最近任务
const recentTasks = ref<RecentTask[]>([
  {
    id: '1',
    name: '快递配送任务-001',
    time: '10:30',
    status: 'completed'
  },
  {
    id: '2',
    name: '快递配送任务-002',
    time: '11:15',
    status: 'active'
  },
  {
    id: '3',
    name: '快递配送任务-003',
    time: '12:00',
    status: 'pending'
  }
]);

// 计算属性
const currentDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });
});

// 方法
const navigateTo = (path: string) => {
  router.push(path);
};

const viewTask = (task: RecentTask) => {
  router.push(`/pilot/task-management`);
};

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

onMounted(() => {
  // 初始化数据
});
</script>

<style scoped>
.pilot-dashboard {
  padding: 24px;
  background: #f8f9fa;
  min-height: 100vh;
}

.dashboard-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.welcome-card {
  background: #ffffff;
  border: 1px solid #e8eaed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
}

.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-text h2 {
  margin: 0 0 8px 0;
  color: #262626;
  font-size: 24px;
  font-weight: 600;
}

.welcome-text p {
  margin: 0;
  color: #8c8c8c;
  font-size: 16px;
}

.quick-actions {
  margin-bottom: 24px;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 20px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 16px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e8eaed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.action-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
}

.action-item:hover {
  background: #f8f9fa;
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  border-color: #d0d7de;
}

.action-icon {
  font-size: 32px;
  margin-bottom: 12px;
  color: #667eea;
}

.action-text {
  font-weight: 500;
  color: #262626;
  text-align: center;
}

.overview-section {
  margin-bottom: 24px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 20px;
}

.overview-item {
  text-align: center;
  padding: 20px;
  background: #ffffff;
  border: 1px solid #e8eaed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.overview-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  border-color: #d0d7de;
}

.overview-number {
  font-size: 28px;
  font-weight: 600;
  color: #667eea;
  margin-bottom: 8px;
}

.overview-label {
  font-size: 14px;
  color: #8c8c8c;
  font-weight: 500;
}

.recent-tasks {
  margin-bottom: 24px;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #e8eaed;
  cursor: pointer;
  transition: all 0.3s ease;
}

.task-item:hover {
  background: #f8f9fa;
  border-color: #d0d7de;
  transform: translateX(4px);
}

.task-info {
  flex: 1;
}

.task-name {
  font-weight: 500;
  margin-bottom: 4px;
  color: #262626;
}

.task-time {
  font-size: 12px;
  color: #8c8c8c;
}

.task-status {
  margin-left: 16px;
}
</style>
