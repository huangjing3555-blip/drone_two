<template>
  <div class="pilot-communication">
    <Page title="实时通信" description="与地面站进行实时通信">
      <div class="communication-container">
        <div class="communication-layout">
          <!-- 左侧：联系人列表 -->
          <Card title="联系人" class="contacts-card">
            <div class="contact-list">
              <div 
                v-for="contact in contacts" 
                :key="contact.id"
                class="contact-item"
                :class="{ active: selectedContact?.id === contact.id }"
                @click="selectContact(contact)"
              >
                <div class="contact-avatar">
                  <Avatar :src="contact.avatar" :size="48">
                    {{ contact.name.charAt(0) }}
                  </Avatar>
                  <div class="status-indicator" :class="contact.status"></div>
                </div>
                <div class="contact-info">
                  <div class="contact-name">{{ contact.name }}</div>
                  <div class="contact-role">{{ contact.role }}</div>
                  <div class="contact-last-message">{{ contact.lastMessage }}</div>
                </div>
                <div class="contact-time">{{ contact.lastTime }}</div>
              </div>
            </div>
          </Card>

          <!-- 中间：聊天区域 -->
          <div class="chat-area">
            <Card class="chat-header">
              <div class="chat-title">
                <Avatar :src="selectedContact?.avatar" :size="40">
                  {{ selectedContact?.name?.charAt(0) }}
                </Avatar>
                <div class="chat-info">
                  <div class="chat-name">{{ selectedContact?.name || '选择联系人' }}</div>
                  <div class="chat-status">
                    <span class="status-dot" :class="selectedContact?.status"></span>
                    {{ selectedContact?.status === 'online' ? '在线' : '离线' }}
                  </div>
                </div>
              </div>
            </Card>

            <Card class="chat-messages" v-if="selectedContact">
              <div class="messages-container" ref="messagesContainer">
                <div 
                  v-for="message in currentMessages" 
                  :key="message.id"
                  class="message-item"
                  :class="{ 'message-own': message.senderId === 'pilot' }"
                >
                  <div class="message-content">
                    <div class="message-text">{{ message.content }}</div>
                    <div class="message-time">{{ message.time }}</div>
                  </div>
                </div>
              </div>
            </Card>

            <Card class="chat-input" v-if="selectedContact">
              <div class="input-container">
                <Input.TextArea
                  v-model:value="newMessage"
                  placeholder="输入消息..."
                  :rows="3"
                  @keydown.enter.prevent="sendMessage"
                />
                <div class="input-actions">
                  <Button type="primary" @click="sendMessage" :disabled="!newMessage.trim()">
                    发送
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          <!-- 右侧：系统通知 -->
          <Card title="系统通知" class="notifications-card">
            <div class="notification-list">
              <div 
                v-for="notification in notifications" 
                :key="notification.id"
                class="notification-item"
                :class="notification.type"
              >
                <div class="notification-icon">
                  <InfoCircleOutlined v-if="notification.type === 'info'" />
                  <WarningOutlined v-else-if="notification.type === 'warning'" />
                  <CheckCircleOutlined v-else-if="notification.type === 'success'" />
                  <CloseCircleOutlined v-else />
                </div>
                <div class="notification-content">
                  <div class="notification-title">{{ notification.title }}</div>
                  <div class="notification-message">{{ notification.message }}</div>
                  <div class="notification-time">{{ notification.time }}</div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Page>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, nextTick, onMounted } from 'vue';
import { 
  Card, 
  Avatar, 
  Input, 
  Button, 
  message
} from 'ant-design-vue';
import { 
  InfoCircleOutlined, 
  WarningOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined 
} from '@ant-design/icons-vue';
import { Page } from '@vben/common-ui';

interface Contact {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  status: 'online' | 'offline';
  lastMessage: string;
  lastTime: string;
}

interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  time: string;
}

interface Notification {
  id: string;
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  message: string;
  time: string;
}

const selectedContact = ref<Contact | null>(null);
const newMessage = ref('');
const messagesContainer = ref<HTMLElement>();

// 模拟联系人数据
const contacts = ref<Contact[]>([
  {
    id: '1',
    name: '地面控制中心',
    role: '调度员',
    status: 'online',
    lastMessage: '请确认任务状态',
    lastTime: '10:30'
  },
  {
    id: '2',
    name: '技术支持',
    role: '工程师',
    status: 'online',
    lastMessage: '无人机状态正常',
    lastTime: '09:15'
  },
  {
    id: '3',
    name: '安全监控',
    role: '安全员',
    status: 'offline',
    lastMessage: '请注意飞行安全',
    lastTime: '昨天'
  }
]);

// 模拟消息数据
const messages = ref<{ [key: string]: ChatMessage[] }>({
  '1': [
    {
      id: '1',
      senderId: 'ground',
      content: '您好，请确认当前任务状态',
      time: '10:30'
    },
    {
      id: '2',
      senderId: 'pilot',
      content: '正在执行配送任务，预计15分钟后完成',
      time: '10:31'
    },
    {
      id: '3',
      senderId: 'ground',
      content: '收到，请注意天气变化',
      time: '10:32'
    }
  ],
  '2': [
    {
      id: '1',
      senderId: 'tech',
      content: '无人机系统检查完成，状态正常',
      time: '09:15'
    },
    {
      id: '2',
      senderId: 'pilot',
      content: '谢谢，电池电量充足',
      time: '09:16'
    }
  ],
  '3': [
    {
      id: '1',
      senderId: 'safety',
      content: '请注意飞行安全，避开禁飞区域',
      time: '昨天'
    }
  ]
});

// 模拟通知数据
const notifications = ref<Notification[]>([
  {
    id: '1',
    type: 'info',
    title: '系统通知',
    message: '新的飞行任务已分配',
    time: '10:30'
  },
  {
    id: '2',
    type: 'warning',
    title: '天气预警',
    message: '预计下午有阵雨，请注意飞行安全',
    time: '09:00'
  },
  {
    id: '3',
    type: 'success',
    message: '任务完成',
    title: '配送任务已完成',
    time: '08:45'
  }
]);

// 计算属性
const currentMessages = computed(() => {
  if (!selectedContact.value) return [];
  return messages.value[selectedContact.value.id] || [];
});

// 方法
const selectContact = (contact: Contact) => {
  selectedContact.value = contact;
  nextTick(() => {
    scrollToBottom();
  });
};

const sendMessage = async () => {
  if (!newMessage.value.trim() || !selectedContact.value) return;

  const message: ChatMessage = {
    id: Date.now().toString(),
    senderId: 'pilot',
    content: newMessage.value,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  };

  if (selectedContact.value && !messages.value[selectedContact.value.id]) {
    messages.value[selectedContact.value.id] = [];
  }
  
  if (selectedContact.value && messages.value[selectedContact.value.id]) {
    messages.value[selectedContact.value.id].push(message);
  }
  
  // 更新联系人的最后消息
  selectedContact.value.lastMessage = newMessage.value;
  selectedContact.value.lastTime = message.time;
  
  newMessage.value = '';
  
  nextTick(() => {
    scrollToBottom();
  });

  // 模拟回复
  setTimeout(() => {
    const reply: ChatMessage = {
      id: (Date.now() + 1).toString(),
      senderId: selectedContact.value?.id === '1' ? 'ground' : 'tech',
      content: '收到您的消息，正在处理...',
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    };
    
    if (selectedContact.value && messages.value[selectedContact.value.id]) {
      messages.value[selectedContact.value.id].push(reply);
      selectedContact.value.lastMessage = reply.content;
      selectedContact.value.lastTime = reply.time;
      
      nextTick(() => {
        scrollToBottom();
      });
    }
  }, 1000);
};

const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
};

onMounted(() => {
  // 默认选择第一个联系人
  if (contacts.value.length > 0 && contacts.value[0]) {
    selectContact(contacts.value[0]);
  }
});
</script>

<style scoped>
.pilot-communication {
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e3f2fd 100%);
  min-height: 100vh;
  width: 100%;
}

.communication-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.communication-layout {
  display: grid;
  grid-template-columns: 320px 1fr 320px;
  gap: 16px;
  height: 720px;
}

.contacts-card {
  height: 100%;
  background: #ffffff;
  border: 2px solid #ffcc80;
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.08);
  border-radius: 16px;
  padding: 20px;
}

.contact-list {
  height: 100%;
  overflow-y: auto;
  padding: 8px;
}

.contact-item {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  border-radius: 12px;
  margin-bottom: 8px;
  transition: all 0.3s ease;
  background: #ffffff;
  border: 1px solid #f0f0f0;
}

.contact-item:hover {
  background: #faf5ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.1);
  border-color: #ffcc80;
}

.contact-item.active {
  background: #fff8e1;
  color: #f57c00;
  border-color: #ffcc80;
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.2);
}

.contact-avatar {
  position: relative;
  margin-right: 12px;
}

.status-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
}

.status-indicator.online {
  background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
}

.status-indicator.offline {
  background: linear-gradient(135deg, #d9d9d9 0%, #bfbfbf 100%);
}

.contact-info {
  flex: 1;
  min-width: 0;
}

.contact-name {
  font-weight: 600;
  margin-bottom: 4px;
  color: #262626;
}

.contact-role {
  font-size: 12px;
  color: #595959;
  margin-bottom: 4px;
}

.contact-last-message {
  font-size: 12px;
  color: #8c8c8c;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}

.contact-time {
  font-size: 12px;
  color: #8c8c8c;
}

.chat-area {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-header {
  background: #ffffff;
  border: 2px solid #90caf9;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.08);
  border-radius: 16px;
  padding: 20px;
}

.chat-header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.chat-user-info {
  display: flex;
  align-items: center;
}

.chat-user-avatar {
  margin-right: 12px;
}

.chat-user-details h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #262626;
}

.chat-status {
  font-size: 13px;
  color: #595959;
  display: flex;
  align-items: center;
  gap: 6px;
}

.chat-actions {
  display: flex;
  gap: 8px;
}

.chat-messages {
  flex: 1;
  background: #ffffff;
  border: 2px solid #90caf9;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.08);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #fafafa;
  border-radius: 12px;
  margin: 16px;
}

.message-item {
  display: flex;
  margin-bottom: 16px;
  align-items: flex-end;
}

.message-item.own {
  justify-content: flex-end;
}

.message-avatar {
  margin: 0 8px;
}

.message-content {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #f0f0f0;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  position: relative;
}

.message-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(248, 249, 250, 0.8) 100%);
  pointer-events: none;
}

.message-own .message-content {
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  color: white;
  border-color: #1890ff;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.message-own .message-content::before {
  background: linear-gradient(135deg, rgba(24, 144, 255, 0.9) 0%, rgba(64, 169, 255, 0.9) 100%);
}

.message-text {
  margin-bottom: 4px;
  position: relative;
  z-index: 1;
}

.message-time {
  font-size: 12px;
  color: #595959;
  position: relative;
  z-index: 1;
}

.chat-input {
  background: #ffffff;
  border: 2px solid #90caf9;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.08);
  border-radius: 16px;
  padding: 20px;
  margin-top: 16px;
}

.input-container {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.message-input {
  flex: 1;
}

.send-button {
  margin-bottom: 4px;
}

.notifications-card {
  height: 100%;
  background: #ffffff;
  border: 2px solid #80cbc4;
  box-shadow: 0 4px 12px rgba(0, 150, 136, 0.08);
  border-radius: 16px;
  padding: 20px;
}

.notifications-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.notifications-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #262626;
}

.notifications-list {
  height: calc(100% - 60px);
  overflow-y: auto;
  padding: 8px;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 8px;
  border-left: 4px solid;
  transition: all 0.3s ease;
  background: #ffffff;
  border: 1px solid #f0f0f0;
  position: relative;
}

.notification-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 12px;
  opacity: 0.7;
  pointer-events: none;
}

.notification-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-color: #80cbc4;
}

.notification-item.info {
  background: #ffffff;
  border-left-color: #1890ff;
  border-color: #bae7ff;
}

.notification-item.info::before {
  background: linear-gradient(135deg, rgba(240, 249, 255, 0.8) 0%, rgba(230, 247, 255, 0.8) 100%);
}

.notification-item.warning {
  background: #ffffff;
  border-left-color: #faad14;
  border-color: #ffe7ba;
}

.notification-item.warning::before {
  background: linear-gradient(135deg, rgba(255, 251, 240, 0.8) 0%, rgba(255, 247, 230, 0.8) 100%);
}

.notification-item.success {
  background: #ffffff;
  border-left-color: #52c41a;
  border-color: #d9f7be;
}

.notification-item.success::before {
  background: linear-gradient(135deg, rgba(246, 255, 237, 0.8) 0%, rgba(240, 249, 255, 0.8) 100%);
}

.notification-item.error {
  background: #ffffff;
  border-left-color: #ff4d4f;
  border-color: #ffccc7;
}

.notification-item.error::before {
  background: linear-gradient(135deg, rgba(255, 242, 240, 0.8) 0%, rgba(255, 231, 230, 0.8) 100%);
}

.notification-icon {
  margin-right: 12px;
  margin-top: 2px;
  position: relative;
  z-index: 1;
}

.notification-content {
  flex: 1;
  position: relative;
  z-index: 1;
}

.notification-title {
  font-weight: 600;
  margin-bottom: 4px;
  color: #262626;
}

.notification-message {
  font-size: 14px;
  color: #595959;
  margin-bottom: 4px;
}

.notification-time {
  font-size: 12px;
  color: #8c8c8c;
}

/* 添加一些微妙的动画效果 */
.contact-item,
.notification-item,
.message-content {
  transition: all 0.3s ease;
}

/* 为不同类型的联系人添加微妙的颜色差异 */
.contact-item:nth-child(3n+1) { /* Light Blue */
  border-left: 4px solid #91d5ff;
}

.contact-item:nth-child(3n+2) { /* Light Yellow */
  border-left: 4px solid #ffe7ba;
}

.contact-item:nth-child(3n+3) { /* Light Green */
  border-left: 4px solid #d9f7be;
}

/* 为消息添加微妙的颜色变化 */
.message-item:nth-child(4n+1) .message-content { /* Light Blue */
  border-left: 4px solid #bae7ff;
}

.message-item:nth-child(4n+2) .message-content { /* Light Yellow */
  border-left: 4px solid #ffe7ba;
}

.message-item:nth-child(4n+3) .message-content { /* Light Green */
  border-left: 4px solid #d9f7be;
}

.message-item:nth-child(4n+4) .message-content { /* Light Red */
  border-left: 4px solid #ffccc7;
}
</style>
