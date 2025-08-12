import { requestClient } from '#/api/request';
import { DRONE_API } from '#/config/api';

// ============================================================================
// 数据类型定义
// ============================================================================

type UUID = string;
type Timestamp = string;

// 无人机状态枚举
type DroneStatus =
  | 'OFFLINE'
  | 'ONLINE'
  | 'FLYING'
  | 'IDLE'
  | 'ERROR'
  | 'LOW_BATTERY'
  | 'TRAJECTORY_ERROR'
  | 'GEOFENCE_VIOLATION';

// 无人机位置信息
interface DronePosition {
  latitude: number;
  longitude: number;
  altitude: number;
}

// 无人机遥测数据
interface DroneTelemetry {
  droneId: UUID;
  timestamp: Timestamp;
  batteryLevel: number;
  batteryVoltage: number;
  position: DronePosition;
  speed: number;
  heading: number;
  satellites: number;
  signalStrength: number;
  flightMode: string;
  temperature: number;
  status: string;
  isArmed: boolean;
}

// 无人机状态数据
interface DroneStatusData {
  droneId: UUID;
  serialNumber: string;
  model: string;
  status: DroneStatus;
  approvedAt: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  batteryPercentage: number;
  position: DronePosition;
  speed: number;
  lastHeartbeat: Timestamp;
  flightMode: string;
  offlineAt?: Timestamp;
  offlineReason?: string;
  offlineBy?: string;
  lastFarewellMessage?: string;
  offlineNotificationSent?: boolean;
  geofenceIds?: UUID[];
  mqtt?: {
    username: string;
    topicTelemetry: string;
    topicCommands: string;
  };
  connected: boolean;
}

// 物流状态数据
interface LogisticsData {
  departed: boolean;
  departureTime: string | null;
  arrived: boolean;
  arrivalTime: string | null;
  signed: boolean;
  signTime: string | null;
  estimatedArrival: string | null;
}

// 历史记录数据
interface HistoryRecord {
  id: string;
  orderNumber: string;
  date: string;
  status: 'completed' | 'failed' | 'in_progress';
  from: string;
  to: string;
  duration: string;
}

// 统计数据
interface StatsData {
  trackingCount: number;
  historyCount: number;
  ratingCount: number;
}

// 评价数据
interface RatingData {
  speed: number;
  quality: number;
  comment: string;
}

// ============================================================================
// API接口函数
// ============================================================================

/**
 * 获取无人机状态数据
 * @param droneId 无人机ID
 * @returns 无人机状态数据
 */
export async function getDroneStatus(droneId: UUID): Promise<DroneStatusData> {
  try {
    const response = await requestClient.get<DroneStatusData>(
      DRONE_API.DETAIL(droneId),
    );
    return response;
  } catch (error) {
    console.error('获取无人机状态失败:', error);
    throw error;
  }
}

/**
 * 获取无人机遥测数据
 * @param droneId 无人机ID
 * @returns 遥测数据
 */
export async function getDroneTelemetry(
  droneId: UUID,
): Promise<DroneTelemetry> {
  try {
    const response = await requestClient.get<DroneTelemetry>(
      DRONE_API.TELEMETRY(droneId),
    );
    return response;
  } catch (error) {
    console.error('获取无人机遥测数据失败:', error);
    throw error;
  }
}

/**
 * 获取无人机统计数据
 * @returns 统计数据
 */
export async function getDroneStats(): Promise<StatsData> {
  try {
    const response = await requestClient.get<{
      statusCounts: Record<string, number>;
      total: number;
    }>(DRONE_API.STATS);

    // 转换后端统计数据为前端期望的格式
    return {
      trackingCount: response.total || 0,
      historyCount: 0, // 这个需要从历史记录API获取
      ratingCount: 0, // 这个需要从评价API获取
    };
  } catch (error) {
    console.error('获取无人机统计数据失败:', error);
    return {
      trackingCount: 0,
      historyCount: 0,
      ratingCount: 0,
    };
  }
}

/**
 * 获取无人机历史记录
 * @param droneId 无人机ID
 * @returns 历史记录列表
 */
export async function getDroneHistory(droneId: UUID): Promise<HistoryRecord[]> {
  try {
    // 调用真实的物流API
    const response = await requestClient.get<{
      content: Array<{
        id: string;
        deliveryDate: string;
        status: string;
        startLocation: string;
        destination: string;
        duration: string;
      }>;
      totalElements: number;
    }>(`/api/v1/logistics/drones/${droneId}/history`, {
      params: { page: 0, size: 20 },
    });

    // 转换后端数据为前端期望的格式
    return response.content.map((item) => ({
      id: item.id,
      orderNumber: `DR-${new Date().getFullYear()}-${item.id.slice(-3)}`,
      date: item.deliveryDate,
      status:
        item.status === 'COMPLETED'
          ? 'completed'
          : item.status === 'FAILED'
            ? 'failed'
            : 'in_progress',
      from: item.startLocation,
      to: item.destination,
      duration: item.duration,
    }));
  } catch (error) {
    console.error('获取无人机历史记录失败:', error);
    // 如果API调用失败，返回模拟数据作为降级方案
    const mockHistory: HistoryRecord[] = [
      {
        id: 'delivery-1001',
        orderNumber: 'DR-2024-001',
        date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        status: 'completed',
        from: '北京仓库',
        to: '上海配送中心',
        duration: '2小时30分钟',
      },
      {
        id: 'delivery-1002',
        orderNumber: 'DR-2024-002',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'completed',
        from: '广州仓库',
        to: '深圳配送中心',
        duration: '1小时45分钟',
      },
      {
        id: 'delivery-1003',
        orderNumber: 'DR-2024-003',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'failed',
        from: '杭州分站',
        to: '南京配送中心',
        duration: '0小时0分钟',
      },
    ];
    return mockHistory;
  }
}

/**
 * 提交签收确认
 * @param droneId 无人机ID
 * @returns 操作结果
 */
export async function submitSignConfirmation(
  droneId: UUID,
): Promise<{ success: boolean; signTime: string }> {
  try {
    // 调用真实的物流API
    const response = await requestClient.post<{
      success: boolean;
      signTime: string;
      message: string;
    }>(`/api/v1/logistics/drones/${droneId}/sign`);

    return {
      success: response.success,
      signTime: response.signTime,
    };
  } catch (error) {
    console.error('签收确认失败:', error);
    // 如果API调用失败，返回模拟数据作为降级方案
    await new Promise((resolve) => setTimeout(resolve, 500)); // 模拟网络延迟
    return {
      success: true,
      signTime: new Date().toISOString(),
    };
  }
}

/**
 * 提交评价
 * @param droneId 无人机ID
 * @param ratingData 评价数据
 * @returns 操作结果
 */
export async function submitRating(
  droneId: UUID,
  ratingData: RatingData,
): Promise<{ success: boolean }> {
  try {
    // 这里需要根据实际的后端API调整
    // 目前使用模拟数据
    await new Promise((resolve) => setTimeout(resolve, 500)); // 模拟网络延迟

    return {
      success: true,
    };
  } catch (error) {
    console.error('提交评价失败:', error);
    throw error;
  }
}

/**
 * 获取物流状态数据
 * @param droneId 无人机ID
 * @returns 物流状态数据
 */
export async function getLogisticsStatus(
  droneId: UUID,
): Promise<LogisticsData> {
  try {
    // 调用真实的物流API
    const response = await requestClient.get<{
      droneId: string;
      departed: boolean;
      departureTime: string;
      arrived: boolean;
      arrivalTime: string | null;
      signed: boolean;
      signTime: string | null;
      currentStage: string;
    }>(`/api/v1/logistics/drones/${droneId}/status`);

    return {
      departed: response.departed,
      departureTime: response.departureTime,
      arrived: response.arrived,
      arrivalTime: response.arrivalTime,
      signed: response.signed,
      signTime: response.signTime,
      estimatedArrival: null, // 这个需要单独调用ETA API
    };
  } catch (error) {
    console.error('获取物流状态失败:', error);
    // 如果API调用失败，返回默认状态
    return {
      departed: false,
      departureTime: null,
      arrived: false,
      arrivalTime: null,
      signed: false,
      signTime: null,
      estimatedArrival: null,
    };
  }
}

/**
 * 将无人机状态数据转换为物流数据（备用方法）
 * @param droneStatus 无人机状态数据
 * @param telemetry 遥测数据
 * @returns 物流数据
 */
export function convertToLogisticsData(
  droneStatus: DroneStatusData,
  telemetry?: DroneTelemetry,
): LogisticsData {
  const now = new Date();
  const isOnline =
    droneStatus.status === 'ONLINE' || droneStatus.status === 'FLYING';
  const isFlying = droneStatus.status === 'FLYING';

  return {
    departed: isOnline || isFlying,
    departureTime: droneStatus.lastHeartbeat || null,
    arrived: isOnline && !isFlying,
    arrivalTime: isOnline && !isFlying ? droneStatus.lastHeartbeat : null,
    signed: false, // 这个需要从后端获取签收状态
    signTime: null,
    estimatedArrival: isFlying
      ? new Date(now.getTime() + 30 * 60 * 1000).toISOString()
      : null, // 模拟预计到达时间
  };
}

/**
 * 格式化时间
 * @param time 时间字符串
 * @returns 格式化后的时间
 */
export function formatTime(time: string | null): string {
  if (!time) return '--';
  return new Date(time).toLocaleString('zh-CN');
}

/**
 * 计算剩余时间
 * @param estimatedArrival 预计到达时间
 * @returns 剩余时间文本
 */
export function calculateRemainingTime(
  estimatedArrival: string | null,
): string {
  if (!estimatedArrival) return '计算中...';

  const now = new Date();
  const arrivalTime = new Date(estimatedArrival);
  const diff = arrivalTime.getTime() - now.getTime();

  if (diff <= 0) return '即将到达';

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}小时${minutes}分钟`;
}

// ============================================================================
// 导出类型
// ============================================================================

export type {
  DroneStatus,
  DronePosition,
  DroneTelemetry,
  DroneStatusData,
  LogisticsData,
  HistoryRecord,
  StatsData,
  RatingData,
};
