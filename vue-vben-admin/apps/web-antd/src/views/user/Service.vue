<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue';
import {
  Card,
  Button,
  Modal,
  Input,
  Avatar,
  Upload,
  message,
  Space,
  Empty,
  Tag,
} from 'ant-design-vue';
import {
  UploadOutlined,
  CustomerServiceOutlined,
  TeamOutlined,
} from '@ant-design/icons-vue';

interface AgentDto {
  serverChatId: string;
  serverChatName: string;
  avatarUrl?: string;
  online?: boolean;
  specialty?: string;
  rating?: number;
}

interface PilotDto {
  pilotId: string;
  pilotName: string;
  avatarUrl?: string;
  specialty: string;
  experience: string;
  currentOrder?: string;
  status: 'available' | 'busy' | 'offline';
}

interface ChatMessage {
  id: string;
  role: 'client' | 'agent' | 'pilot' | 'system';
  contentType: 'text' | 'image';
  content: string;
  createdAt: string;
  isTyping?: boolean;
}

// 客服数据（模拟）
const Agents: AgentDto[] = [
  {
    serverChatId: 'agent-001',
    serverChatName: '测试1',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=agent-001',
    online: true,
    specialty: '无人机订单咨询',
    rating: 4.8,
  },
];

// 飞手数据（订单固定的飞手）
const Pilots: PilotDto[] = [
  {
    pilotId: 'pilot-001',
    pilotName: '张飞手',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=pilot-001',
    specialty: '无人机配送',
    experience: '5年飞行经验',
    currentOrder: 'ORD-2024-001',
    status: 'busy',
  },
];

// 状态
const loadingAgents = ref(false);
const loadError = ref<string | null>(null);
const agents = ref<AgentDto[]>([]);
const selectedAgent = ref<AgentDto | null>(null);
const selectedPilot = ref<PilotDto | null>(null);
const agentModalVisible = ref(false);
const pilotModalVisible = ref(false);
const currentOrderPilot = ref<PilotDto | null>(null);

// 聊天
const messages = ref<ChatMessage[]>([]);
const inputText = ref('');
const sending = ref(false);

let unmounted = false;

// 客服列表（模拟）
async function fetchAgents() {
  try {
    loadingAgents.value = true;
    loadError.value = null;

    agents.value = Agents; // 使用模拟数据
  } catch (e: any) {
    agents.value = [];
    loadError.value = '数据获取失败';
  } finally {
    loadingAgents.value = false;
  }
}

// 飞手信息
function getCurrentOrderPilot() {
  const currentOrder = 'ORD-2024-001'; // 模拟数据
  currentOrderPilot.value =
    Pilots.find((pilot) => pilot.currentOrder === currentOrder) || null;
}

// 客服对话
function ServiceTyping(agentName: string, userMessage: string) {
  const typingMessage: ChatMessage = {
    id: `typing-${Date.now()}`,
    role: 'agent',
    contentType: 'text',
    content: `${agentName}正在输入...`,
    createdAt: new Date().toISOString(),
    isTyping: true,
  };

  messages.value.push(typingMessage);

  // 移除正在输入的消息
  const index = messages.value.findIndex((msg) => msg.id === typingMessage.id);
  if (index !== -1) {
    messages.value.splice(index, 1);
  }

  // 添加回复（模拟）
  const response = `感谢您的咨询！我是${agentName}，我会尽快处理您的问题。`;
  addLocalMessage('agent', response);
}

// 飞手对话
function PilotTyping(pilotName: string, userMessage: string) {
  const typingMessage: ChatMessage = {
    id: `typing-${Date.now()}`,
    role: 'pilot',
    contentType: 'text',
    content: `${pilotName}正在输入...`,
    createdAt: new Date().toISOString(),
    isTyping: true,
  };

  messages.value.push(typingMessage);

  // 移除正在输入的消息
  const index = messages.value.findIndex((msg) => msg.id === typingMessage.id);
  if (index !== -1) {
    messages.value.splice(index, 1);
  }

  // 添加飞手回复
  const responses = ['好的，我明白了，马上处理。']; // 模拟
  const response = responses[Math.floor(Math.random() * responses.length)];
  addLocalMessage('pilot', response || '好的，我明白了，马上处理。');
}

function openAgentModal() {
  agentModalVisible.value = true;
}

function chooseAgent(agent: AgentDto) {
  selectedAgent.value = agent;
  selectedPilot.value = null;
  agentModalVisible.value = false;

  // 清空聊天记录
  messages.value = [];

  // 系统消息
  messages.value.push({
    id: String(Date.now()),
    role: 'system',
    contentType: 'text',
    content: `已接入客服：${agent.serverChatName || '客服'} (${agent.specialty || '客服服务'})`,
    createdAt: new Date().toISOString(),
  });

  // 客服欢迎消息
  setTimeout(() => {
    addLocalMessage(
      'agent',
      `您好！我是${agent.serverChatName || '客服'}，专门负责${agent.specialty || '客服服务'}。很高兴为您服务，请问有什么可以帮助您的吗？`,
    );
  }, 500);
}

// 联系飞手
function connectPilot() {
  if (!currentOrderPilot.value) {
    message.warning('当前没有关联的飞手信息');
    return;
  }

  selectedPilot.value = currentOrderPilot.value;
  selectedAgent.value = null;
  pilotModalVisible.value = false;

  // 清空聊天记录
  messages.value = [];

  // 系统消息
  messages.value.push({
    id: String(Date.now()),
    role: 'system',
    contentType: 'text',
    content: `已连接飞手：${currentOrderPilot.value.pilotName}`,
    createdAt: new Date().toISOString(),
  });

  // 飞手欢迎消息
  setTimeout(() => {
    addLocalMessage(
      'pilot',
      `您好！我是${currentOrderPilot.value?.pilotName || '飞手'}，负责您当前订单的配送。请问有什么可以帮助您的吗？`,
    );
  }, 500);
}

function addLocalMessage(
  role: 'client' | 'agent' | 'pilot' | 'system',
  content: string,
) {
  messages.value.push({
    id: String(Date.now() + Math.random()),
    role,
    contentType: 'text',
    content,
    createdAt: new Date().toISOString(),
  });
}

async function sendMessage() {
  if (!selectedAgent.value && !selectedPilot.value) {
    message.warning('请先选择客服或联系飞手');
    return;
  }
  if (!inputText.value.trim()) return;

  try {
    sending.value = true;
    const userMessage = inputText.value.trim();
    addLocalMessage('client', userMessage);
    inputText.value = '';

    // 根据当前聊天类型决定回复方式
    if (selectedPilot.value) {
      // 飞手回复
      PilotTyping(selectedPilot.value.pilotName, userMessage);
    } else if (selectedAgent.value) {
      // 人工客服回复
      ServiceTyping(selectedAgent.value.serverChatName || '客服', userMessage);
    }
  } catch (e) {
    console.error(e);
    message.error('发送失败');
  } finally {
    sending.value = false;
  }
}

// 上传（模拟）
async function customUpload(option: any) {
  try {
    // 模拟上传延迟
    await new Promise((resolve) => setTimeout(resolve, 1000));

    message.success('图片上传成功');
    addLocalMessage('client', `[图片] 已上传图片文件`);
    option.onSuccess({ url: 'mock-image-url' }, option.file);
  } catch (e) {
    option.onError(e);
  }
}

// 清空聊天记录
function clearChat() {
  messages.value = [];
  if (selectedAgent.value || selectedPilot.value) {
    addLocalMessage('system', '聊天记录已清空');
  }
}

// 飞手状态
function getPilotStatusColor(status: 'available' | 'busy' | 'offline') {
  switch (status) {
    case 'available':
      return 'green';
    case 'busy':
      return 'orange';
    case 'offline':
      return 'red';
    default:
      return 'gray';
  }
}
function getPilotStatusText(status: 'available' | 'busy' | 'offline') {
  switch (status) {
    case 'available':
      return '空闲';
    case 'busy':
      return '忙碌';
    case 'offline':
      return '离线';
    default:
      return '未知';
  }
}

onMounted(() => {
  // 获取当前订单的飞手信息
  getCurrentOrderPilot();

  // 再异步拉取客服列表
  setTimeout(() => {
    fetchAgents();
  }, 0);
});

onUnmounted(() => {
  unmounted = true;
});
</script>

<template>
  <div class="service-page">
    <Card title="在线客服系统" :bordered="false">
      <div class="top-controls">
        <Space wrap>
          <Button type="primary" @click="openAgentModal">
            <CustomerServiceOutlined /> 选择人工客服
          </Button>
          <Button type="dashed" @click="connectPilot">
            <TeamOutlined /> 联系飞手
          </Button>
          <Button @click="clearChat" danger>清空聊天</Button>
        </Space>

        <!-- 当前聊天对象信息 -->
        <div
          v-if="selectedAgent || selectedPilot"
          class="current-chat-info-inline"
        >
          <div class="chat-card-inline">
            <Avatar
              :src="
                selectedPilot
                  ? selectedPilot.avatarUrl
                  : selectedAgent?.avatarUrl
              "
              :size="32"
            />
            <div class="chat-details-inline">
              <div class="chat-name">
                {{
                  selectedPilot
                    ? selectedPilot.pilotName
                    : selectedAgent?.serverChatName
                }}
              </div>
              <div class="chat-tags">
                <Tag
                  v-if="selectedPilot"
                  :color="getPilotStatusColor(selectedPilot.status)"
                  size="small"
                >
                  {{ getPilotStatusText(selectedPilot.status) }}
                </Tag>
                <Tag v-else size="small">
                  {{ selectedAgent?.online ? '在线' : '离线' }}
                </Tag>
                <Tag
                  v-if="selectedPilot && selectedPilot.currentOrder"
                  color="purple"
                  size="small"
                >
                  订单: {{ selectedPilot.currentOrder }}
                </Tag>

                <Tag size="small" color="default">
                  {{
                    selectedPilot
                      ? selectedPilot.specialty
                      : selectedAgent?.specialty || '客服服务'
                  }}
                </Tag>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 聊天面板-->
      <div v-if="selectedAgent || selectedPilot" class="chat-panel">
        <div class="messages">
          <div class="message-list">
            <div
              v-for="item in messages"
              :key="item.id"
              :class="[
                'message-item',
                `message-${item.role}`,
                { 'typing-message': item.isTyping },
              ]"
            >
              <div v-if="item.role === 'system'" class="system-message">
                <span class="system-text">{{ item.content }}</span>
              </div>
              <div
                v-else-if="item.role === 'client'"
                class="message-bubble user-message"
              >
                <div class="message-content">
                  {{ item.content }}
                </div>
                <div class="message-time">
                  {{
                    new Date(item.createdAt).toLocaleTimeString('zh-CN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  }}
                </div>
              </div>
              <div v-else class="message-bubble agent-message">
                <div class="message-avatar">
                  <Avatar
                    v-if="item.role === 'agent'"
                    :src="selectedAgent?.avatarUrl"
                    :size="32"
                  />
                  <Avatar
                    v-else-if="item.role === 'pilot'"
                    :src="selectedPilot?.avatarUrl"
                    :size="32"
                  />
                  <Avatar v-else :size="32" style="background-color: #1890ff">
                    {{ item.role === 'system' ? '系统' : '客服' }}
                  </Avatar>
                </div>
                <div class="message-content">
                  <div class="message-sender">
                    {{
                      item.role === 'agent'
                        ? selectedAgent?.serverChatName || '客服'
                        : item.role === 'pilot'
                          ? selectedPilot?.pilotName || '飞手'
                          : '系统'
                    }}
                  </div>
                  <div class="message-text">{{ item.content }}</div>
                  <div class="message-time">
                    {{
                      new Date(item.createdAt).toLocaleTimeString('zh-CN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="input-area">
          <div class="input-container">
            <Input.TextArea
              v-model:value="inputText"
              :rows="3"
              class="message-input"
              placeholder="输入消息... (按Enter发送)"
              @keypress.enter.prevent="sendMessage"
            />
            <div class="input-actions">
              <Upload :custom-request="customUpload" :show-upload-list="false">
                <Button><UploadOutlined /> 上传图片</Button>
              </Upload>
              <Button
                type="primary"
                :loading="sending"
                @click="sendMessage"
                size="large"
              >
                发送
              </Button>
            </div>
          </div>
        </div>

        <template v-if="!loadingAgents && agents.length === 0">
          <div style="margin-top: 12px">
            <Empty :description="loadError || '暂无客服数据'" />
          </div>
        </template>
      </div>

      <!-- 初始状态提示-->
      <div v-if="!selectedAgent && !selectedPilot" class="initial-state">
        <Empty
          :description="'请选择人工客服或联系飞手开始对话'"
          :image="Empty.PRESENTED_IMAGE_SIMPLE"
        />
      </div>
    </Card>

    <!-- 客服选择 -->
    <Modal
      v-model:visible="agentModalVisible"
      title="选择人工客服"
      :footer="null"
      width="600px"
    >
      <div class="agents-grid">
        <div
          v-for="agent in agents"
          :key="agent.serverChatId"
          class="agent-card-select"
          @click="chooseAgent(agent)"
        >
          <Avatar :src="agent.avatarUrl" :size="64" />
          <div class="agent-info">
            <h4>{{ agent.serverChatName }}</h4>
            <p class="specialty">{{ agent.specialty }}</p>
            <div class="agent-status">
              <Tag :color="agent.online ? 'green' : 'red'">
                {{ agent.online ? '在线' : '离线' }}
              </Tag>
            </div>
          </div>
          <Button type="primary" :disabled="!agent.online">
            {{ agent.online ? '选择' : '离线' }}
          </Button>
        </div>
      </div>

      <div
        v-if="!loadingAgents && agents.length === 0"
        style="margin-top: 16px"
      >
        <Empty :description="loadError || '暂无客服数据'" />
      </div>
    </Modal>

    <!-- 飞手联系弹窗 -->
    <Modal
      v-model:visible="pilotModalVisible"
      title="飞手联系信息"
      :footer="null"
      width="600px"
    >
      <div v-if="currentOrderPilot" class="pilot-modal-single">
        <div class="pilot-modal-card">
          <Avatar :src="currentOrderPilot.avatarUrl" :size="80" />
          <div class="pilot-modal-info">
            <h3>{{ currentOrderPilot.pilotName }}</h3>
            <p class="pilot-specialty">{{ currentOrderPilot.specialty }}</p>
            <p class="pilot-experience">{{ currentOrderPilot.experience }}</p>
            <div class="pilot-modal-status">
              <Tag :color="getPilotStatusColor(currentOrderPilot.status)">
                {{ getPilotStatusText(currentOrderPilot.status) }}
              </Tag>
              <Tag v-if="currentOrderPilot.currentOrder" color="purple">
                当前订单: {{ currentOrderPilot.currentOrder }}
              </Tag>
            </div>
            <div class="pilot-contact-info">
              <p class="pilot-note">
                <strong>注意：</strong>飞手为订单固定分配，不可选择更换
              </p>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="pilot-modal-empty">
        <Empty :description="'暂无订单飞手信息'" />
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.service-page {
  padding: 16px;
}

.top-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 16px;
}

.current-chat-info-inline {
  flex-shrink: 0;
}

.chat-card-inline {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
  min-width: 200px;
}

.chat-details-inline {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chat-name {
  font-size: 14px;
  font-weight: 500;
  color: #262626;
  white-space: nowrap;
}

.chat-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.chat-panel {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px;
  background: #fafafa;
}

.messages {
  height: 400px;
  overflow-y: auto;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
}

.input-area {
  margin-top: 16px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
}

.input-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.message-input {
  width: 100% !important;
}

.message-input .ant-input {
  width: 100%;
  resize: none;
}

.input-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: flex-end;
}

.agent-item {
  cursor: pointer;
}

.current-agent-info {
  margin-bottom: 16px;
}

.current-chat-info {
  margin-bottom: 16px;
}

.chat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
}

.chat-card-compact {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
}

.chat-details-compact {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.chat-header h4 {
  margin: 0;
  color: #262626;
  font-size: 16px;
  white-space: nowrap;
}

.chat-info-row {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #595959;
  font-size: 14px;
}

.chat-specialty {
  color: #595959;
}

.chat-phone {
  color: #1890ff;
}

.chat-details h4 {
  margin: 0 0 4px 0;
  color: #262626;
}

.chat-details p {
  margin: 0 0 8px 0;
  color: #595959;
  font-size: 14px;
}

.chat-status {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.agent-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
}

.agent-details h4 {
  margin: 0 0 4px 0;
  color: #262626;
}

.agent-details p {
  margin: 0 0 8px 0;
  color: #595959;
  font-size: 14px;
}

.agents-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.agent-card-select {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: white;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.agent-card-select:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
}

.agent-info {
  flex: 1;
}

.agent-info h4 {
  margin: 0 0 4px 0;
  color: #262626;
}

.specialty {
  margin: 0 0 8px 0;
  color: #595959;
  font-size: 14px;
}

.agent-status {
  display: flex;
  gap: 8px;
}

.typing-message {
  font-style: italic;
  color: #8c8c8c;
}

.role-client {
  color: #1890ff;
  font-weight: 500;
}

.role-agent {
  color: #52c41a;
  font-weight: 500;
}

.role-system {
  color: #722ed1;
  font-weight: 500;
}

.role-pilot {
  color: #fa8c16;
  font-weight: 500;
}

.pilot-info-section {
  margin-bottom: 16px;
}

.pilot-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
  transition: all 0.3s ease;
}

.pilot-card:hover {
  border-color: #52c41a;
  box-shadow: 0 2px 8px rgba(82, 196, 26, 0.1);
}

.pilot-details h4 {
  margin: 0 0 4px 0;
  color: #262626;
}

.pilot-specialty {
  margin: 0 0 4px 0;
  color: #595959;
  font-size: 14px;
}

.pilot-experience {
  margin: 0 0 8px 0;
  color: #8c8c8c;
  font-size: 12px;
}

.pilot-status {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.pilot-phone {
  margin-top: 8px;
  color: #1890ff;
  font-size: 14px;
}

.pilot-modal-single {
  display: flex;
  justify-content: center;
}

.pilot-modal-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e8e8e8;
  transition: all 0.3s ease;
  width: 100%;
}

.pilot-modal-card:hover {
  border-color: #52c41a;
  box-shadow: 0 2px 8px rgba(82, 196, 26, 0.1);
}

.pilot-modal-info h3 {
  margin: 0 0 8px 0;
  color: #262626;
  font-size: 18px;
}

.pilot-modal-info .pilot-specialty {
  margin: 0 0 4px 0;
  color: #595959;
  font-size: 14px;
}

.pilot-modal-info .pilot-experience {
  margin: 0 0 8px 0;
  color: #8c8c8c;
  font-size: 12px;
}

.pilot-modal-status {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.pilot-contact-info {
  margin-top: 12px;
}

.pilot-modal-info .pilot-phone {
  margin: 0 0 8px 0;
  color: #1890ff;
  font-size: 14px;
}

.pilot-note {
  margin: 0;
  color: #8c8c8c;
  font-size: 12px;
  font-style: italic;
}

.initial-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  background: #fafafa;
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  margin-top: 16px;
}

/* New styles for message bubbles */
.message-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
}

.message-item {
  display: flex;
  align-items: flex-start;
}

.message-bubble {
  display: flex;
  align-items: flex-start;
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  position: relative;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.message-bubble:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.user-message {
  margin-left: auto;
  background: #5b79ff;
  color: white;
  border: none;
}

.user-message .message-time {
  color: rgba(255, 255, 255, 0.8);
}

.agent-message {
  margin-right: auto;
  background: white;
  border: 1px solid #e8e8e8;
}

.message-content {
  word-break: break-word;
  flex: 1;
}

.message-sender {
  font-size: 12px;
  color: #1890ff;
  margin-bottom: 4px;
  font-weight: 500;
}

.message-text {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
}

.message-time {
  font-size: 10px;
  color: #999;
  margin-top: 6px;
  text-align: right;
}

.system-message {
  text-align: center;
  padding: 8px 16px;
  background-color: #f0f2f5;
  border: 1px solid #dcdfe6;
  border-radius: 20px;
  margin: 8px auto;
  max-width: 80%;
}

.system-text {
  font-size: 12px;
  color: #595959;
  font-style: italic;
}

.message-avatar {
  margin-right: 10px;
  flex-shrink: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .message-bubble {
    max-width: 85%;
    padding: 10px 14px;
  }

  .message-list {
    padding: 12px;
  }

  .top-controls {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .chat-card-inline {
    min-width: auto;
    justify-content: center;
  }
}
</style>
