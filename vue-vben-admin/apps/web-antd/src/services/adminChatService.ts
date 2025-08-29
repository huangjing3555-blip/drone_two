import SockJS from 'sockjs-client';
import Stomp from 'webstomp-client';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  receiverId: string;
  receiverName: string;
  receiverRole: string;
  content: string;
  messageType: string;
  timestamp: string;
  isRead: boolean;
}

export interface Contact {
  id: string;
  name: string;
  role: string;
  roleName: string;
  avatar?: string;
  status: 'online' | 'offline';
  lastMessage: string;
  lastTime: string;
  unreadCount: number;
}

export class AdminChatService {
  private stompClient: any = null;
  private connected = false;
  private reconnectTimer: number | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private messageCallbacks: ((message: ChatMessage) => void)[] = [];
  private contactCallbacks: ((contacts: Contact[]) => void)[] = [];
  private statusCallbacks: ((status: boolean) => void)[] = [];

  constructor(private baseUrl: string = 'http://localhost:8080') {}

  /**
   * 连接到WebSocket服务器
   */
  connect(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      if (this.connected) {
        resolve(true);
        return;
      }

      try {
        const socket = new SockJS(`${this.baseUrl}/ws/admin-chat`);
        this.stompClient = Stomp.over(socket);

        // 禁用调试日志
        this.stompClient.debug = () => {};

        this.stompClient.connect(
          {},
          () => {
            this.connected = true;
            this.reconnectAttempts = 0;
            this.notifyStatusChange(true);
            console.log('管理员聊天WebSocket连接成功');

            // 订阅聊天消息
            this.stompClient.subscribe('/topic/admin-chat/messages', (message: any) => {
              try {
                const chatMessage = JSON.parse(message.body);
                this.notifyMessageReceived(chatMessage);
              } catch (error) {
                console.error('解析聊天消息失败:', error);
              }
            });

            // 订阅联系人状态更新
            this.stompClient.subscribe('/topic/admin-chat/contacts', (message: any) => {
              try {
                const contacts = JSON.parse(message.body);
                this.notifyContactsUpdate(contacts);
              } catch (error) {
                console.error('解析联系人更新失败:', error);
              }
            });

            resolve(true);
          },
          (error: any) => {
            console.error('管理员聊天WebSocket连接失败:', error);
            this.connected = false;
            this.notifyStatusChange(false);
            this.scheduleReconnect();
            reject(error);
          }
        );
      } catch (error) {
        console.error('创建WebSocket连接失败:', error);
        reject(error);
      }
    });
  }

  /**
   * 断开WebSocket连接
   */
  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.stompClient && this.connected) {
      this.stompClient.disconnect();
      this.connected = false;
      this.notifyStatusChange(false);
    }
  }

  /**
   * 发送聊天消息
   */
  sendMessage(message: Omit<ChatMessage, 'id' | 'timestamp' | 'isRead'>) {
    if (!this.connected || !this.stompClient) {
      console.error('WebSocket未连接，无法发送消息');
      return false;
    }

    try {
      this.stompClient.send('/app/admin-chat/send-message', JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('发送消息失败:', error);
      return false;
    }
  }

  /**
   * 标记消息为已读
   */
  markMessageAsRead(messageId: string) {
    if (!this.connected || !this.stompClient) {
      return false;
    }

    try {
      this.stompClient.send('/app/admin-chat/mark-read', JSON.stringify({ messageId }));
      return true;
    } catch (error) {
      console.error('标记消息已读失败:', error);
      return false;
    }
  }

  /**
   * 获取联系人列表
   */
  getContacts() {
    if (!this.connected || !this.stompClient) {
      return false;
    }

    try {
      this.stompClient.send('/app/admin-chat/get-contacts', JSON.stringify({}));
      return true;
    } catch (error) {
      console.error('获取联系人列表失败:', error);
      return false;
    }
  }

  /**
   * 获取聊天历史
   */
  getChatHistory(contactId: string, limit: number = 50) {
    if (!this.connected || !this.stompClient) {
      return false;
    }

    try {
      this.stompClient.send('/app/admin-chat/get-history', JSON.stringify({ 
        contactId, 
        limit 
      }));
      return true;
    } catch (error) {
      console.error('获取聊天历史失败:', error);
      return false;
    }
  }

  /**
   * 订阅消息接收事件
   */
  onMessageReceived(callback: (message: ChatMessage) => void) {
    this.messageCallbacks.push(callback);
  }

  /**
   * 订阅联系人更新事件
   */
  onContactsUpdate(callback: (contacts: Contact[]) => void) {
    this.contactCallbacks.push(callback);
  }

  /**
   * 订阅连接状态变化事件
   */
  onStatusChange(callback: (status: boolean) => void) {
    this.statusCallbacks.push(callback);
  }

  /**
   * 取消订阅
   */
  unsubscribe(callback: Function) {
    this.messageCallbacks = this.messageCallbacks.filter(cb => cb !== callback);
    this.contactCallbacks = this.contactCallbacks.filter(cb => cb !== callback);
    this.statusCallbacks = this.statusCallbacks.filter(cb => cb !== callback);
  }

  /**
   * 获取连接状态
   */
  isConnected(): boolean {
    return this.connected;
  }

  private notifyMessageReceived(message: ChatMessage) {
    this.messageCallbacks.forEach(callback => {
      try {
        callback(message);
      } catch (error) {
        console.error('消息回调执行失败:', error);
      }
    });
  }

  private notifyContactsUpdate(contacts: Contact[]) {
    this.contactCallbacks.forEach(callback => {
      try {
        callback(contacts);
      } catch (error) {
        console.error('联系人更新回调执行失败:', error);
      }
    });
  }

  private notifyStatusChange(status: boolean) {
    this.statusCallbacks.forEach(callback => {
      try {
        callback(status);
      } catch (error) {
        console.error('状态变化回调执行失败:', error);
      }
    });
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('达到最大重连次数，停止重连');
      return;
    }

    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectAttempts++;
      console.log(`尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      this.connect().catch(() => {
        this.scheduleReconnect();
      });
    }, this.reconnectDelay);
  }
}

// 创建单例实例
export const adminChatService = new AdminChatService();




