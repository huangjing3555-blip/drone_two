<template>
  <div class="admin-chat">
    <Page title="管理员聊天" description="与飞手和用户进行实时通信">
      <div class="chat-container">
        <div class="chat-layout">
          <!-- 左侧：联系人列表 -->
          <Card title="联系人" class="contacts-card">
            <div class="connection-status">
              <div class="status-indicator" :class="{ connected: isConnected }"></div>
              <span class="status-text">{{ isConnected ? '已连接' : '未连接' }}</span>
            </div>
            <div class="contact-filters">
              <Select v-model:value="selectedRole" placeholder="选择角色" style="width: 100%; margin-bottom: 12px;">
                <Select.Option value="all">全部</Select.Option>
                <Select.Option value="admin">管理员</Select.Option>
                <Select.Option value="pilot">飞手</Select.Option>
                <Select.Option value="user">用户</Select.Option>
              </Select>
            </div>
            <div class="contact-list">
              <div 
                v-for="contact in filteredContacts" 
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
                  <div class="contact-role">{{ contact.roleName }}</div>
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
              <VbenScrollbar class="messages-container" ref="messagesContainer">
                <div 
                  v-for="message in currentMessages" 
                  :key="message.id"
                  class="message-item"
                  :class="{ 'message-own': message.senderId === 'admin' }"
                >
                  <div class="message-content">
                    <div class="message-text">{{ message.content }}</div>
                    <div class="message-time">{{ message.time }}</div>
                  </div>
                </div>
              </VbenScrollbar>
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
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue';
import { 
  Card, 
  Avatar, 
  Input, 
  Button, 
  Select,
  message,
  notification
} from 'ant-design-vue';
import { 
  InfoCircleOutlined, 
  WarningOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined 
} from '@ant-design/icons-vue';
import { Page } from '@vben/common-ui';
import { VbenScrollbar } from '@vben-core/shadcn-ui';
import { adminChatService, type ChatMessage as ServiceChatMessage, type Contact as ServiceContact } from '#/services/adminChatService';

interface Contact {
  id: string;
  name: string;
  role: string;
  roleName: string;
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
const selectedRole = ref<string>('all');
const isConnected = ref(false);
const isLoading = ref(false);

// 模拟联系人数据
const contacts = ref<Contact[]>([
  {
    id: '1',
    name: '张三',
    role: 'pilot',
    roleName: '飞手',
    status: 'online',
    lastMessage: '任务已完成，请确认',
    lastTime: '10:30'
  },
  {
    id: '2',
    name: '李四',
    role: 'pilot',
    roleName: '飞手',
    status: 'online',
    lastMessage: '无人机状态正常',
    lastTime: '09:15'
  },
  {
    id: '3',
    name: '王五',
    role: 'user',
    roleName: '用户',
    status: 'offline',
    lastMessage: '请问我的订单什么时候能到？',
    lastTime: '昨天'
  },
  {
    id: '4',
    name: '赵六',
    role: 'user',
    roleName: '用户',
    status: 'online',
    lastMessage: '谢谢，服务很好',
    lastTime: '08:45'
  },
  {
    id: '5',
    name: '技术支持',
    role: 'admin',
    roleName: '管理员',
    status: 'online',
    lastMessage: '系统维护通知',
    lastTime: '07:30'
  }
]);

// 过滤联系人
const filteredContacts = computed(() => {
  if (selectedRole.value === 'all') {
    return contacts.value;
  }
  return contacts.value.filter(contact => contact.role === selectedRole.value);
});

// 模拟消息数据
const messages = ref<{ [key: string]: ChatMessage[] }>({
  '1': [
    {
      id: '1',
      senderId: 'pilot',
      content: '您好，我是飞手张三，任务已完成，请确认',
      time: '10:30'
    },
    {
      id: '2',
      senderId: 'admin',
      content: '收到，正在确认任务完成情况',
      time: '10:31'
    },
    {
      id: '3',
      senderId: 'pilot',
      content: '好的，等待您的确认',
      time: '10:32'
    }
  ],
  '2': [
    {
      id: '1',
      senderId: 'pilot',
      content: '无人机系统检查完成，状态正常',
      time: '09:15'
    },
    {
      id: '2',
      senderId: 'admin',
      content: '很好，继续保持',
      time: '09:16'
    }
  ],
  '3': [
    {
      id: '1',
      senderId: 'user',
      content: '请问我的订单什么时候能到？',
      time: '昨天'
    },
    {
      id: '2',
      senderId: 'admin',
      content: '您好，您的订单正在配送中，预计今天下午到达',
      time: '昨天'
    }
  ],
  '4': [
    {
      id: '1',
      senderId: 'user',
      content: '谢谢，服务很好',
      time: '08:45'
    },
    {
      id: '2',
      senderId: 'admin',
      content: '感谢您的认可，我们会继续努力',
      time: '08:46'
    }
  ],
  '5': [
    {
      id: '1',
      senderId: 'admin',
      content: '系统将于今晚22:00-24:00进行维护，请提前做好准备',
      time: '07:30'
    }
  ]
});

// 模拟通知数据
const notifications = ref<Notification[]>([
  {
    id: '1',
    type: 'info',
    title: '系统通知',
    message: '新的飞手注册申请待审核',
    time: '10:30'
  },
  {
    id: '2',
    type: 'warning',
    title: '无人机异常',
    message: '无人机DRONE-001电池电量低于20%',
    time: '09:00'
  },
  {
    id: '3',
    type: 'success',
    title: '任务完成',
    message: '配送任务TASK-2024-001已完成',
    time: '08:45'
  },
  {
    id: '4',
    type: 'error',
    title: '系统错误',
    message: '地理围栏服务连接异常',
    time: '08:30'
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

  const messageContent = newMessage.value;
  newMessage.value = '';

  // 如果WebSocket连接正常，使用WebSocket发送
  if (isConnected.value) {
    const success = adminChatService.sendMessage({
      senderId: 'admin',
      senderName: '管理员',
      senderRole: 'admin',
      receiverId: selectedContact.value.id,
      receiverName: selectedContact.value.name,
      receiverRole: selectedContact.value.role,
      content: messageContent,
      messageType: 'TEXT'
    });

    if (!success) {
      notification.error({
        message: '发送失败',
        description: '消息发送失败，请检查网络连接'
      });
      return;
    }
  } else {
    // 如果WebSocket未连接，使用模拟数据
    const message: ChatMessage = {
      id: Date.now().toString(),
      senderId: 'admin',
      content: messageContent,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    };

    if (selectedContact.value && !messages.value[selectedContact.value.id]) {
      messages.value[selectedContact.value.id] = [];
    }
    
    if (selectedContact.value && messages.value[selectedContact.value.id]) {
      messages.value[selectedContact.value.id].push(message);
    }
    
    // 更新联系人的最后消息
    selectedContact.value.lastMessage = messageContent;
    selectedContact.value.lastTime = message.time;
    
    nextTick(() => {
      scrollToBottom();
    });

    // 模拟回复
    setTimeout(() => {
      const reply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        senderId: selectedContact.value?.role === 'pilot' ? 'pilot' : 'user',
        content: getAutoReply(selectedContact.value?.role || ''),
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
  }
};

const getAutoReply = (role: string): string => {
  const replies = {
    pilot: ['收到，正在执行', '任务已确认', '状态正常，继续执行'],
    user: ['感谢您的咨询', '我们会尽快处理', '如有问题请随时联系'],
    admin: ['收到通知', '正在处理中', '系统正常']
  };
  
  const roleReplies = replies[role as keyof typeof replies] || replies.user;
  return roleReplies[Math.floor(Math.random() * roleReplies.length)];
};

const scrollToBottom = () => {
  if (messagesContainer.value) {
    // 获取 VbenScrollbar 内部的滚动容器
    const scrollContainer = messagesContainer.value.$el?.querySelector('[data-radix-scroll-area-viewport]');
    if (scrollContainer) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
    }
  }
};

// 初始化WebSocket连接
const initWebSocket = async () => {
  try {
    isLoading.value = true;
    await adminChatService.connect();
    
    // 订阅消息接收
    adminChatService.onMessageReceived((message: ServiceChatMessage) => {
      handleIncomingMessage(message);
    });
    
    // 订阅联系人更新
    adminChatService.onContactsUpdate((contacts: ServiceContact[]) => {
      updateContacts(contacts);
    });
    
    // 订阅连接状态变化
    adminChatService.onStatusChange((status: boolean) => {
      isConnected.value = status;
      if (!status) {
        notification.warning({
          message: '连接断开',
          description: '聊天服务连接已断开，正在尝试重连...'
        });
      } else {
        notification.success({
          message: '连接成功',
          description: '聊天服务连接已恢复'
        });
      }
    });
    
    // 获取联系人列表
    adminChatService.getContacts();
    
  } catch (error) {
    console.error('初始化WebSocket失败:', error);
    notification.error({
      message: '连接失败',
      description: '无法连接到聊天服务，将使用模拟数据'
    });
  } finally {
    isLoading.value = false;
  }
};

// 处理接收到的消息
const handleIncomingMessage = (message: ServiceChatMessage) => {
  const contactId = message.senderId;
  
  if (!messages.value[contactId]) {
    messages.value[contactId] = [];
  }
  
  const chatMessage: ChatMessage = {
    id: message.id,
    senderId: message.senderId,
    content: message.content,
    time: new Date(message.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  };
  
  messages.value[contactId].push(chatMessage);
  
  // 更新联系人的最后消息
  const contact = contacts.value.find(c => c.id === contactId);
  if (contact) {
    contact.lastMessage = message.content;
    contact.lastTime = chatMessage.time;
  }
  
  // 如果当前选中的联系人收到消息，滚动到底部
  if (selectedContact.value?.id === contactId) {
    nextTick(() => {
      scrollToBottom();
    });
  }
};

// 更新联系人列表
const updateContacts = (serviceContacts: ServiceContact[]) => {
  contacts.value = serviceContacts.map(contact => ({
    id: contact.id,
    name: contact.name,
    role: contact.role,
    roleName: contact.roleName,
    avatar: contact.avatar,
    status: contact.status,
    lastMessage: contact.lastMessage,
    lastTime: contact.lastTime
  }));
};

onMounted(() => {
  // 初始化WebSocket连接
  initWebSocket();
  
  // 默认选择第一个联系人
  if (contacts.value.length > 0 && contacts.value[0]) {
    selectContact(contacts.value[0]);
  }
});

onUnmounted(() => {
  // 清理WebSocket连接
  adminChatService.disconnect();
});
</script>

<style scoped>
.admin-chat {
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e3f2fd 100%);
  min-height: calc(100vh - 120px); /* 减去头部和页脚的高度 */
  width: 100%;
  display: flex;
  flex-direction: column;
}

.chat-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  flex: 1;
  min-height: 0; /* 重要：允许flex子元素收缩 */
}

.chat-layout {
  display: grid;
  grid-template-columns: 320px 1fr 320px;
  gap: 16px;
  height: calc(100vh - 200px); /* 动态计算高度，减去头部、页脚、padding等 */
  min-height: 600px; /* 最小高度 */
  max-height: 900px; /* 最大高度 */
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .chat-layout {
    grid-template-columns: 280px 1fr 280px;
  }
}

@media (max-width: 1200px) {
  .chat-layout {
    grid-template-columns: 250px 1fr 250px;
  }
}

@media (max-width: 992px) {
  .chat-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
    height: auto;
    min-height: calc(100vh - 200px);
  }
  
  .contacts-card,
  .notifications-card {
    height: 300px;
  }
}

.contacts-card {
  height: 100%;
  background: #ffffff;
  border: 2px solid #e7d7d7;
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.08);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  flex-shrink: 0; /* 防止收缩 */
}

.connection-status .status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #dc3545;
  transition: background-color 0.3s ease;
}

.connection-status .status-indicator.connected {
  background: #28a745;
}

.connection-status .status-text {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

.contact-filters {
  margin-bottom: 16px;
  flex-shrink: 0; /* 防止收缩 */
}

.contact-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  min-height: 0; /* 重要：允许flex子元素收缩 */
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
  background: #fff5f5;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.1);
  border-color: #ff6b6b;
}

.contact-item.active {
  background: #fff0f0;
  color: #f18585;
  border-color: #ff6b6b;
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.2);
}

.contact-avatar {
  position: relative;
  margin-right: 12px;
  flex-shrink: 0; /* 防止收缩 */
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
  flex-shrink: 0; /* 防止收缩 */
}

.chat-area {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0; /* 重要：允许flex子元素收缩 */
}

.chat-header {
  background: #ffffff;
  border: 2px solid #afc4da;
  box-shadow: 0 4px 12px rgba(116, 185, 255, 0.08);
  border-radius: 16px;
  padding: 20px;
  flex-shrink: 0; /* 防止收缩 */
}

.chat-title {
  display: flex;
  align-items: center;
}

.chat-info {
  margin-left: 12px;
}

.chat-name {
  font-weight: 600;
  font-size: 16px;
  color: #262626;
  margin-bottom: 4px;
}

.chat-status {
  font-size: 13px;
  color: #595959;
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.online {
  background: #52c41a;
}

.status-dot.offline {
  background: #d9d9d9;
}

.chat-messages {
  flex: 1;
  background: #ffffff;
  border: 2px solid #afc4da;
  box-shadow: 0 4px 12px rgba(116, 185, 255, 0.08);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  min-height: 0; /* 重要：允许flex子元素收缩 */
  margin: 16px 0;
}

.messages-container {
  flex: 1;
  padding: 20px;
  background: #fafafa;
  border-radius: 12px;
  margin: 16px;
  min-height: 0; /* 重要：允许flex子元素收缩 */
}

.message-item {
  display: flex;
  margin-bottom: 16px;
  align-items: flex-end;
}

.message-item.message-own {
  justify-content: flex-end;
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
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%);
  color: white;
  border-color: #ff6b6b;
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
}

.message-own .message-content::before {
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.9) 0%, rgba(255, 142, 142, 0.9) 100%);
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
  border: 2px solid #afc4da;
  box-shadow: 0 4px 12px rgba(116, 185, 255, 0.08);
  border-radius: 16px;
  padding: 20px;
  flex-shrink: 0; /* 防止收缩 */
}

.input-container {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.input-actions {
  margin-bottom: 4px;
}

.notifications-card {
  height: 100%;
  background: #ffffff;
  border: 2px solid #96c1b9;
  box-shadow: 0 4px 12px rgba(0, 184, 148, 0.08);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.notification-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  min-height: 0; /* 重要：允许flex子元素收缩 */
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
  border-color: #00b894;
}

.notification-item.info {
  background: #ffffff;
  border-left-color: #74b9ff;
  border-color: #bde0fe;
}

.notification-item.info::before {
  background: linear-gradient(135deg, rgba(240, 249, 255, 0.8) 0%, rgba(230, 247, 255, 0.8) 100%);
}

.notification-item.warning {
  background: #ffffff;
  border-left-color: #fdcb6e;
  border-color: #ffeaa7;
}

.notification-item.warning::before {
  background: linear-gradient(135deg, rgba(255, 251, 240, 0.8) 0%, rgba(255, 247, 230, 0.8) 100%);
}

.notification-item.success {
  background: #ffffff;
  border-left-color: #00b894;
  border-color: #b8e6b8;
}

.notification-item.success::before {
  background: linear-gradient(135deg, rgba(246, 255, 237, 0.8) 0%, rgba(240, 249, 255, 0.8) 100%);
}

.notification-item.error {
  background: #ffffff;
  border-left-color: #ff6b6b;
  border-color: #ffb3b3;
}

.notification-item.error::before {
  background: linear-gradient(135deg, rgba(255, 242, 240, 0.8) 0%, rgba(255, 231, 230, 0.8) 100%);
}

.notification-icon {
  margin-right: 12px;
  margin-top: 2px;
  position: relative;
  z-index: 1;
  flex-shrink: 0; /* 防止收缩 */
}

.notification-content {
  flex: 1;
  position: relative;
  z-index: 1;
  min-width: 0; /* 允许文本收缩 */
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
  word-wrap: break-word; /* 允许长文本换行 */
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
.contact-item[data-role="pilot"] {
  border-left: 4px solid #74b9ff;
}

.contact-item[data-role="user"] {
  border-left: 4px solid #00b894;
}

.contact-item[data-role="admin"] {
  border-left: 4px solid #ff6b6b;
}

/* 滚动条样式优化 */
.contact-list::-webkit-scrollbar,
.notification-list::-webkit-scrollbar {
  width: 6px;
}

.contact-list::-webkit-scrollbar-track,
.notification-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.contact-list::-webkit-scrollbar-thumb,
.notification-list::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.contact-list::-webkit-scrollbar-thumb:hover,
.notification-list::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
