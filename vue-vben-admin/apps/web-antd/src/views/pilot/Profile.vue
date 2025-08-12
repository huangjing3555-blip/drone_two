<template>
  <div class="pilot-profile">
    <Page title="个人中心" description="管理您的个人信息和设置">
      <div class="profile-container">
        <!-- 顶部统计卡片 -->
        <div class="stats-overview">
          <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-content">
              <div class="stat-number">{{ flightStats.totalFlights }}</div>
              <div class="stat-label">总飞行次数</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⏱️</div>
            <div class="stat-content">
              <div class="stat-number">{{ flightStats.totalHours }}</div>
              <div class="stat-label">总飞行小时</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">📏</div>
            <div class="stat-content">
              <div class="stat-number">{{ flightStats.totalDistance }}</div>
              <div class="stat-label">总飞行距离(km)</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">🎯</div>
            <div class="stat-content">
              <div class="stat-number">{{ flightStats.successRate }}%</div>
              <div class="stat-label">任务成功率</div>
            </div>
          </div>
        </div>

        <div class="profile-layout">
          <!-- 左侧：个人信息和最近活动 -->
          <div class="left-column">
            <Card title="个人信息" class="profile-card">
              <div class="profile-header">
                <Avatar :size="80" :src="userInfo.avatar">
                  {{ userInfo.name.charAt(0) }}
                </Avatar>
                <div class="profile-info">
                  <h3>{{ userInfo.name }}</h3>
                  <p>{{ userInfo.role }}</p>
                  <p>{{ userInfo.department }}</p>
                </div>
              </div>
              
              <Divider />
              
              <div class="profile-details">
                <div class="detail-item">
                  <span class="label">工号:</span>
                  <span class="value">{{ userInfo.employeeId }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">手机号:</span>
                  <span class="value">{{ userInfo.phone }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">邮箱:</span>
                  <span class="value">{{ userInfo.email }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">入职时间:</span>
                  <span class="value">{{ userInfo.joinDate }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">飞行执照:</span>
                  <span class="value">{{ userInfo.license }}</span>
                </div>
              </div>
              
              <div class="profile-actions">
                <Button type="primary" @click="editProfile">
                  编辑信息
                </Button>
              </div>
            </Card>

            <Card title="最近活动" class="activity-card">
              <div class="activity-list">
                <div 
                  v-for="activity in recentActivities" 
                  :key="activity.id"
                  class="activity-item"
                >
                  <div class="activity-icon" :class="activity.type">
                    {{ activity.icon }}
                  </div>
                  <div class="activity-content">
                    <div class="activity-title">{{ activity.title }}</div>
                    <div class="activity-desc">{{ activity.description }}</div>
                    <div class="activity-time">{{ activity.time }}</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <!-- 中间：技能认证和任务状态 -->
          <div class="center-column">
            <Card title="技能认证" class="skills-card">
              <div class="skills-list">
                <div 
                  v-for="skill in skills" 
                  :key="skill.id"
                  class="skill-item"
                >
                  <div class="skill-info">
                    <div class="skill-name">{{ skill.name }}</div>
                    <div class="skill-level">{{ skill.level }}</div>
                  </div>
                  <Progress :percent="skill.progress" size="small" />
                </div>
              </div>
            </Card>

            <Card title="当前任务状态" class="task-status-card">
              <div class="task-status-list">
                <div 
                  v-for="task in currentTasks" 
                  :key="task.id"
                  class="task-item"
                  :class="task.status"
                >
                  <div class="task-header">
                    <div class="task-title">{{ task.title }}</div>
                    <div class="task-status-badge">{{ task.statusText }}</div>
                  </div>
                  <div class="task-details">
                    <div class="task-info">
                      <span class="task-label">任务ID:</span>
                      <span class="task-value">{{ task.id }}</span>
                    </div>
                    <div class="task-info">
                      <span class="task-label">开始时间:</span>
                      <span class="task-value">{{ task.startTime }}</span>
                    </div>
                    <div class="task-info">
                      <span class="task-label">预计完成:</span>
                      <span class="task-value">{{ task.estimatedTime }}</span>
                    </div>
                  </div>
                  <div class="task-progress">
                    <Progress :percent="task.progress" :status="task.progressStatus" />
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <!-- 右侧：系统设置和性能指标 -->
          <div class="right-column">
            <Card title="系统设置" class="settings-card">
              <div class="settings-grid">
                <div class="setting-group">
                  <h4>通知设置</h4>
                  <div class="setting-item">
                    <span>任务通知</span>
                    <Switch v-model:checked="settings.taskNotification" />
                  </div>
                  <div class="setting-item">
                    <span>系统通知</span>
                    <Switch v-model:checked="settings.systemNotification" />
                  </div>
                  <div class="setting-item">
                    <span>邮件通知</span>
                    <Switch v-model:checked="settings.emailNotification" />
                  </div>
                </div>

                <div class="setting-group">
                  <h4>界面设置</h4>
                  <div class="setting-item">
                    <span>深色模式</span>
                    <Switch v-model:checked="settings.darkMode" />
                  </div>
                  <div class="setting-item">
                    <span>自动刷新</span>
                    <Switch v-model:checked="settings.autoRefresh" />
                  </div>
                  <div class="setting-item">
                    <span>声音提醒</span>
                    <Switch v-model:checked="settings.soundAlert" />
                  </div>
                </div>

                <div class="setting-group">
                  <h4>安全设置</h4>
                  <div class="setting-item">
                    <span>两步验证</span>
                    <Switch v-model:checked="settings.twoFactorAuth" />
                  </div>
                  <div class="setting-item">
                    <span>登录提醒</span>
                    <Switch v-model:checked="settings.loginAlert" />
                  </div>
                  <div class="setting-item">
                    <span>自动锁屏</span>
                    <Switch v-model:checked="settings.autoLock" />
                  </div>
                </div>
              </div>

              <div class="settings-actions">
                <Button type="primary" @click="saveSettings">
                  保存设置
                </Button>
                <Button @click="resetSettings">
                  重置设置
                </Button>
              </div>
            </Card>

            <Card title="性能指标" class="performance-card">
              <div class="performance-metrics">
                <div class="metric-item">
                  <div class="metric-label">响应时间</div>
                  <div class="metric-value">{{ performanceMetrics.responseTime }}ms</div>
                  <div class="metric-status" :class="performanceMetrics.responseTimeStatus">
                    {{ performanceMetrics.responseTimeStatus === 'good' ? '优秀' : '良好' }}
                  </div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">系统稳定性</div>
                  <div class="metric-value">{{ performanceMetrics.stability }}%</div>
                  <div class="metric-status" :class="performanceMetrics.stabilityStatus">
                    {{ performanceMetrics.stabilityStatus === 'good' ? '优秀' : '良好' }}
                  </div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">数据同步</div>
                  <div class="metric-value">{{ performanceMetrics.dataSync }}%</div>
                  <div class="metric-status" :class="performanceMetrics.dataSyncStatus">
                    {{ performanceMetrics.dataSyncStatus === 'good' ? '优秀' : '良好' }}
                  </div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">网络延迟</div>
                  <div class="metric-value">{{ performanceMetrics.networkLatency }}ms</div>
                  <div class="metric-status" :class="performanceMetrics.networkLatencyStatus">
                    {{ performanceMetrics.networkLatencyStatus === 'good' ? '优秀' : '良好' }}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <!-- 编辑个人信息模态框 -->
      <Modal
        v-model:open="editModalVisible"
        title="编辑个人信息"
        width="600px"
        @ok="saveProfile"
        @cancel="cancelEdit"
      >
        <Form
          ref="profileForm"
          :model="editForm"
          :rules="formRules"
          layout="vertical"
        >
          <Form.Item label="姓名" name="name">
            <Input v-model:value="editForm.name" />
          </Form.Item>
          <Form.Item label="手机号" name="phone">
            <Input v-model:value="editForm.phone" />
          </Form.Item>
          <Form.Item label="邮箱" name="email">
            <Input v-model:value="editForm.email" />
          </Form.Item>
          <Form.Item label="个人简介" name="bio">
            <Input.TextArea v-model:value="editForm.bio" :rows="3" />
          </Form.Item>
        </Form>
      </Modal>
    </Page>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue';
import { 
  Card, 
  Avatar, 
  Button, 
  Divider, 
  Progress, 
  Switch, 
  Modal, 
  Form, 
  Input,
  message
} from 'ant-design-vue';
import { Page } from '@vben/common-ui';

interface UserInfo {
  name: string;
  role: string;
  department: string;
  employeeId: string;
  phone: string;
  email: string;
  joinDate: string;
  license: string;
  avatar?: string;
  bio?: string;
}

interface FlightStats {
  totalFlights: number;
  totalHours: number;
  totalDistance: number;
  successRate: number;
}

interface Skill {
  id: string;
  name: string;
  level: string;
  progress: number;
}

interface Settings {
  taskNotification: boolean;
  systemNotification: boolean;
  emailNotification: boolean;
  darkMode: boolean;
  autoRefresh: boolean;
  soundAlert: boolean;
  twoFactorAuth: boolean;
  loginAlert: boolean;
  autoLock: boolean;
}

interface Activity {
  id: string;
  type: 'task' | 'system' | 'warning' | 'success';
  icon: string;
  title: string;
  description: string;
  time: string;
}

interface Task {
  id: string;
  title: string;
  status: 'running' | 'pending' | 'completed' | 'failed';
  statusText: string;
  startTime: string;
  estimatedTime: string;
  progress: number;
  progressStatus: 'active' | 'success' | 'exception';
}

interface PerformanceMetrics {
  responseTime: number;
  responseTimeStatus: 'good' | 'normal';
  stability: number;
  stabilityStatus: 'good' | 'normal';
  dataSync: number;
  dataSyncStatus: 'good' | 'normal';
  networkLatency: number;
  networkLatencyStatus: 'good' | 'normal';
}

const editModalVisible = ref(false);
const profileForm = ref();

// 用户信息
const userInfo = ref<UserInfo>({
  name: '张三',
  role: '飞手',
  department: '无人机配送部',
  employeeId: 'P001',
  phone: '13800138000',
  email: 'zhangsan@company.com',
  joinDate: '2023-01-15',
  license: '无人机驾驶员执照',
  bio: '专业无人机飞手，有3年飞行经验'
});

// 飞行统计
const flightStats = ref<FlightStats>({
  totalFlights: 156,
  totalHours: 89,
  totalDistance: 1250,
  successRate: 98
});

// 技能认证
const skills = ref<Skill[]>([
  {
    id: '1',
    name: '无人机操控',
    level: '高级',
    progress: 95
  },
  {
    id: '2',
    name: '航线规划',
    level: '中级',
    progress: 80
  },
  {
    id: '3',
    name: '应急处理',
    level: '高级',
    progress: 90
  },
  {
    id: '4',
    name: '设备维护',
    level: '中级',
    progress: 75
  }
]);

// 系统设置
const settings = ref<Settings>({
  taskNotification: true,
  systemNotification: true,
  emailNotification: false,
  darkMode: false,
  autoRefresh: true,
  soundAlert: true,
  twoFactorAuth: false,
  loginAlert: true,
  autoLock: true
});

// 最近活动
const recentActivities = ref<Activity[]>([
  {
    id: '1',
    type: 'task',
    icon: '🚁',
    title: '任务完成',
    description: '成功完成配送任务 TASK-2024-001',
    time: '2分钟前'
  },
  {
    id: '2',
    type: 'system',
    icon: '⚙️',
    title: '系统更新',
    description: '无人机控制系统已更新到最新版本',
    time: '15分钟前'
  },
  {
    id: '3',
    type: 'warning',
    icon: '⚠️',
    title: '电量警告',
    description: '无人机 DF-001 电量低于20%',
    time: '30分钟前'
  },
  {
    id: '4',
    type: 'success',
    icon: '✅',
    title: '认证通过',
    description: '飞行技能认证已通过审核',
    time: '1小时前'
  },
  {
    id: '5',
    type: 'task',
    icon: '📋',
    title: '新任务分配',
    description: '收到新的配送任务 TASK-2024-002',
    time: '2小时前'
  }
]);

// 当前任务状态
const currentTasks = ref<Task[]>([
  {
    id: 'TASK-2024-003',
    title: '紧急医疗物资配送',
    status: 'running',
    statusText: '进行中',
    startTime: '09:30',
    estimatedTime: '11:00',
    progress: 65,
    progressStatus: 'active'
  },
  {
    id: 'TASK-2024-004',
    title: '快递包裹配送',
    status: 'pending',
    statusText: '等待中',
    startTime: '11:30',
    estimatedTime: '13:00',
    progress: 0,
    progressStatus: 'active'
  }
]);

// 性能指标
const performanceMetrics = ref<PerformanceMetrics>({
  responseTime: 120,
  responseTimeStatus: 'good',
  stability: 99.8,
  stabilityStatus: 'good',
  dataSync: 98.5,
  dataSyncStatus: 'good',
  networkLatency: 45,
  networkLatencyStatus: 'good'
});

// 编辑表单
const editForm = reactive({
  name: '',
  phone: '',
  email: '',
  bio: ''
});

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
};

// 方法
const editProfile = () => {
  editForm.name = userInfo.value.name;
  editForm.phone = userInfo.value.phone;
  editForm.email = userInfo.value.email;
  editForm.bio = userInfo.value.bio || '';
  editModalVisible.value = true;
};

const saveProfile = async () => {
  try {
    await profileForm.value.validate();
    
    // 更新用户信息
    userInfo.value.name = editForm.name;
    userInfo.value.phone = editForm.phone;
    userInfo.value.email = editForm.email;
    userInfo.value.bio = editForm.bio;
    
    editModalVisible.value = false;
    message.success('个人信息更新成功');
  } catch (error) {
    message.error('请检查输入信息');
  }
};

const cancelEdit = () => {
  editModalVisible.value = false;
};

const saveSettings = async () => {
  try {
    // 这里应该调用API保存设置
    await new Promise(resolve => setTimeout(resolve, 1000));
    message.success('设置保存成功');
  } catch (error) {
    message.error('设置保存失败');
  }
};

const resetSettings = () => {
  settings.value = {
    taskNotification: true,
    systemNotification: true,
    emailNotification: false,
    darkMode: false,
    autoRefresh: true,
    soundAlert: true,
    twoFactorAuth: false,
    loginAlert: true,
    autoLock: true
  };
  message.success('设置已重置');
};

onMounted(() => {
  // 初始化数据
});
</script>

<style scoped>
.pilot-profile {
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e3f2fd 100%);
  min-height: 100vh;
  width: 100%;
}

.profile-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.stats-overview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
  padding: 16px;
  background: linear-gradient(135deg, #ffffff 0%, #f0f8ff 100%);
  border: 1px solid #bbdefb;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.1);
  width: 100%;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border: 1px solid #90caf9;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  background: linear-gradient(135deg, #ffffff 0%, #e3f2fd 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.15);
}

.stat-icon {
  font-size: 32px;
  color: #1976d2;
  margin-bottom: 12px;
}

.stat-content {
  text-align: center;
}

.stat-number {
  font-size: 28px;
  font-weight: 600;
  color: #1565c0;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 13px;
  color: #424242;
  font-weight: 500;
}

.profile-layout {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
  width: 100%;
  min-height: 600px;
}

.left-column,
.center-column,
.right-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.profile-card {
  background: #ffffff;
  border: 2px solid #e1bee7;
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.08);
  border-radius: 16px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.profile-header {
  display: flex;
  align-items: center;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e1bee7;
  border-radius: 12px;
  margin-bottom: 16px;
}

.profile-info {
  margin-left: 20px;
}

.profile-info h3 {
  font-size: 18px;
  font-weight: 600;
  color: #6a1b9a;
  margin-bottom: 6px;
}

.profile-info p {
  font-size: 13px;
  color: #8e24aa;
  margin-bottom: 3px;
}

.profile-details {
  margin-bottom: 16px;
  flex: 1;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-bottom: 1px solid #f3e5f5;
  transition: background-color 0.3s ease;
  border-radius: 8px;
  margin-bottom: 6px;
}

.detail-item:hover {
  background: #faf5ff;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-item .label {
  font-weight: 500;
  color: #8e24aa;
  font-size: 13px;
}

.detail-item .value {
  font-weight: 500;
  color: #6a1b9a;
  font-size: 13px;
}

.profile-actions {
  text-align: center;
  padding-top: 16px;
  border-top: 1px solid #f3e5f5;
}

.profile-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #ba68c8 0%, #9575cd 100%);
}

.profile-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  margin: 0 auto 24px;
  border: 4px solid #ffffff;
  box-shadow: 0 4px 16px rgba(156, 39, 176, 0.15);
  background: linear-gradient(135deg, #ba68c8 0%, #9575cd 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  color: white;
  font-weight: bold;
}

.profile-name {
  font-size: 28px;
  font-weight: 600;
  color: #6a1b9a;
  margin-bottom: 8px;
}

.profile-role {
  font-size: 16px;
  color: #8e24aa;
  margin-bottom: 16px;
  padding: 8px 16px;
  background: #ffffff;
  border: 1px solid #e1bee7;
  border-radius: 20px;
  display: inline-block;
}

.profile-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 24px;
  margin-top: 24px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e1bee7;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.stat-item:hover {
  background: #faf5ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.1);
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #9c27b0;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #8e24aa;
}

.profile-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.personal-info-card {
  background: #ffffff;
  border: 1px solid #e1bee7;
  box-shadow: 0 2px 8px rgba(156, 39, 176, 0.08);
  border-radius: 12px;
  padding: 24px;
}

.info-section {
  margin-bottom: 32px;
}

.info-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #6a1b9a;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f3e5f5;
  position: relative;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 40px;
  height: 2px;
  background: #ba68c8;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f3e5f5;
  transition: background-color 0.3s ease;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 8px;
}

.info-item:hover {
  background: #faf5ff;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 500;
  color: #8e24aa;
}

.info-value {
  font-weight: 500;
  color: #6a1b9a;
}

.skills-section {
  margin-top: 24px;
}

.skill-item {
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e1bee7;
  border-radius: 12px;
  margin-bottom: 12px;
  transition: all 0.3s ease;
}

.skill-item:hover {
  background: #faf5ff;
  transform: translateX(4px);
  box-shadow: 0 2px 8px rgba(156, 39, 176, 0.1);
}

.skill-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.skill-name {
  font-weight: 600;
  color: #6a1b9a;
  font-size: 15px;
}

.skill-level {
  font-size: 12px;
  color: #9c27b0;
  font-weight: 500;
  padding: 4px 10px;
  background: #ffffff;
  border: 1px solid #e1bee7;
  border-radius: 12px;
}

.stats-card {
  background: linear-gradient(135deg, #ffffff 0%, #e8f5e8 100%);
  border: 1px solid #a5d6a7;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.1);
  border-radius: 16px;
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.skills-card {
  background: linear-gradient(135deg, #ffffff 0%, #fff3e0 100%);
  border: 1px solid #ffcc80;
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.1);
  border-radius: 16px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  flex: 1;
}

.stat-item {
  text-align: center;
  padding: 16px 12px;
  background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%);
  border: 1px solid #a5d6a7;
  border-radius: 12px;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stat-item:hover {
  background: linear-gradient(135deg, #ffffff 0%, #e8f5e8 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.15);
}

.stat-number {
  font-size: 20px;
  font-weight: 600;
  color: #2e7d32;
  margin-bottom: 6px;
}

.stat-label {
  font-size: 12px;
  color: #388e3c;
}

.skills-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

.task-status-card {
  background: linear-gradient(135deg, #ffffff 0%, #e3f2fd 100%);
  border: 1px solid #90caf9;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.1);
  border-radius: 16px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.task-status-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

.task-item {
  padding: 16px;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border: 1px solid #90caf9;
  border-radius: 12px;
  transition: all 0.3s ease;
  margin-bottom: 12px;
}

.task-item:hover {
  background: linear-gradient(135deg, #ffffff 0%, #e3f2fd 100%);
  transform: translateX(4px);
  box-shadow: 0 2px 8px rgba(33, 150, 243, 0.15);
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.task-title {
  font-weight: 600;
  color: #1565c0;
  font-size: 15px;
  margin-bottom: 8px;
}

.task-status-badge {
  font-size: 12px;
  color: #1976d2;
  font-weight: 500;
  padding: 4px 10px;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border: 1px solid #90caf9;
  border-radius: 12px;
}

.task-details {
  margin-bottom: 12px;
}

.task-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.task-label {
  font-weight: 500;
  color: #1976d2;
  font-size: 13px;
}

.task-value {
  font-weight: 500;
  color: #1565c0;
  font-size: 13px;
}

.task-progress {
  margin-top: 8px;
}

.settings-card {
  background: #ffffff;
  border: 2px solid #f8bbd9;
  box-shadow: 0 4px 12px rgba(233, 30, 99, 0.08);
  border-radius: 16px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.settings-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 16px;
  flex: 1;
}

.setting-group {
  padding: 16px;
  background: #ffffff;
  border: 1px solid #f8bbd9;
  border-radius: 8px;
}

.setting-group h4 {
  margin-bottom: 16px;
  color: #e91e63;
  font-size: 14px;
  font-weight: 600;
  padding-bottom: 8px;
  border-bottom: 2px solid #f8bbd9;
  position: relative;
}

.setting-group h4::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 30px;
  height: 2px;
  background: #f06292;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-bottom: 1px solid #fce4ec;
  transition: background-color 0.3s ease;
  border-radius: 8px;
  margin-bottom: 6px;
}

.setting-item:hover {
  background: #fef7f9;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item span {
  font-weight: 500;
  color: #e91e63;
  font-size: 13px;
}

.settings-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f8bbd9;
}

.performance-card {
  background: linear-gradient(135deg, #ffffff 0%, #e0f2f1 100%);
  border: 1px solid #80cbc4;
  box-shadow: 0 4px 12px rgba(0, 150, 136, 0.1);
  border-radius: 16px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.performance-metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  flex: 1;
}

.metric-item {
  text-align: center;
  padding: 20px 16px;
  background: linear-gradient(135deg, #e0f2f1 0%, #b2dfdb 100%);
  border: 1px solid #80cbc4;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.metric-item:hover {
  background: linear-gradient(135deg, #ffffff 0%, #e0f2f1 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 150, 136, 0.15);
}

.metric-label {
  font-size: 13px;
  color: #00695c;
  margin-bottom: 8px;
  font-weight: 500;
}

.metric-value {
  font-size: 22px;
  font-weight: 600;
  color: #00838f;
  margin-bottom: 8px;
}

.metric-status {
  font-size: 12px;
  color: #00838f;
  font-weight: 500;
  padding: 4px 10px;
  background: linear-gradient(135deg, #e0f2f1 0%, #b2dfdb 100%);
  border: 1px solid #80cbc4;
  border-radius: 12px;
}

.activity-card {
  background: linear-gradient(135deg, #ffffff 0%, #fff8e1 100%);
  border: 1px solid #ffecb3;
  box-shadow: 0 4px 12px rgba(255, 193, 7, 0.1);
  border-radius: 16px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  padding: 16px;
  background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%);
  border: 1px solid #ffd54f;
  border-radius: 12px;
  transition: all 0.3s ease;
  margin-bottom: 12px;
}

.activity-item:hover {
  background: linear-gradient(135deg, #ffffff 0%, #fff8e1 100%);
  transform: translateX(4px);
  box-shadow: 0 2px 8px rgba(255, 193, 7, 0.15);
}

.activity-icon {
  font-size: 28px;
  color: #f57c00;
  margin-right: 16px;
  margin-top: 2px;
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-weight: 600;
  color: #e65100;
  font-size: 15px;
  margin-bottom: 6px;
}

.activity-desc {
  font-size: 13px;
  color: #bf360c;
  margin-bottom: 6px;
  line-height: 1.4;
}

.activity-time {
  font-size: 12px;
  color: #d84315;
  font-weight: 500;
}
</style>
