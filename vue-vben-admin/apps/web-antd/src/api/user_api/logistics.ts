import { requestClient as defHttp } from '#/api/request';

enum LogisticsApi {
  LogisticsStatus = '/v1/logistics/drones/{id}/status',
  ConfirmSign = '/v1/logistics/drones/{id}/sign',
  RouteHistory = '/v1/logistics/drones/{id}/route',
  EstimatedArrival = '/v1/logistics/drones/{id}/eta',
  Orders = '/v1/logistics/orders',
  OrderDetail = '/v1/logistics/orders/{id}',
  UserOrders = '/v1/logistics/users/{userId}/orders',
  Stats = '/v1/logistics/stats',
}

export interface LogisticsStatus {
  droneId: string;
  departed: boolean;
  departureTime: string;
  arrived: boolean;
  arrivalTime: string | null;
  signed: boolean;
  signTime: string | null;
  currentStage: 'pre-flight' | 'in-transit' | 'arrived' | 'delivered';
}

export const getLogisticsStatus = (droneId: string) => {
  return defHttp.get<LogisticsStatus>(
    LogisticsApi.LogisticsStatus.replace('{id}', droneId),
  );
};

export const confirmDeliverySign = (droneId: string) => {
  return defHttp.post<{ success: boolean }>(
    LogisticsApi.ConfirmSign.replace('{id}', droneId),
  );
};

export const getRouteHistory = (droneId: string) => {
  return defHttp.get<
    Array<{
      timestamp: string;
      latitude: number;
      longitude: number;
      altitude: number;
    }>
  >(LogisticsApi.RouteHistory.replace('{id}', droneId));
};

export const getEstimatedArrival = (droneId: string) => {
  return defHttp.get<{
    estimatedTime: string;
    remainingDistance: number;
    averageSpeed: number;
  }>(LogisticsApi.EstimatedArrival.replace('{id}', droneId));
};

// ============================================================================
// 物流订单相关API
// ============================================================================

/** 物流订单状态枚举 */
export enum LogisticsOrderStatus {
  PENDING = 'pending', // 待处理
  IN_PROGRESS = 'in_progress', // 配送中
  COMPLETED = 'completed', // 已完成
  CANCELLED = 'cancelled', // 已取消
  FAILED = 'failed', // 配送失败
}

/** 物流订单数据接口 */
export interface LogisticsOrder {
  id: string;
  orderId: string;
  droneId: string;
  userId: string;
  from: string;
  to: string;
  fromCoords?: [number, number];
  toCoords?: [number, number];
  path?: [number, number][];
  status: LogisticsOrderStatus;
  departureTime?: string;
  arrivalTime?: string;
  signTime?: string;
  estimatedArrival?: string;
  createdAt: string;
  updatedAt: string;
}

/** 物流统计数据接口 */
export interface LogisticsStats {
  totalOrders: number;
  completedOrders: number;
  inProgressOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  failedOrders: number;
  averageDeliveryTime: number;
}

/** 创建物流订单请求 */
export interface CreateLogisticsOrderRequest {
  droneId: string;
  from: string;
  to: string;
  fromCoords?: [number, number];
  toCoords?: [number, number];
  path?: [number, number][];
}

/** 更新物流订单状态请求 */
export interface UpdateLogisticsOrderRequest {
  status: LogisticsOrderStatus;
  departureTime?: string;
  arrivalTime?: string;
  signTime?: string;
  estimatedArrival?: string;
}

/**
 * 获取所有物流订单
 */
export const getLogisticsOrders = (params?: {
  status?: LogisticsOrderStatus;
  userId?: string;
  page?: number;
  size?: number;
}) => {
  return defHttp.get<LogisticsOrder[]>(LogisticsApi.Orders, { params });
};

/**
 * 获取物流订单详情
 */
export const getLogisticsOrder = (orderId: string) => {
  return defHttp.get<LogisticsOrder>(
    LogisticsApi.OrderDetail.replace('{id}', orderId),
  );
};

/**
 * 创建物流订单
 */
export const createLogisticsOrder = (data: CreateLogisticsOrderRequest) => {
  return defHttp.post<LogisticsOrder>(LogisticsApi.Orders, data);
};

/**
 * 更新物流订单
 */
export const updateLogisticsOrder = (
  orderId: string,
  data: UpdateLogisticsOrderRequest,
) => {
  return defHttp.put<LogisticsOrder>(
    LogisticsApi.OrderDetail.replace('{id}', orderId),
    data,
  );
};

/**
 * 删除物流订单
 */
export const deleteLogisticsOrder = (orderId: string) => {
  return defHttp.delete(LogisticsApi.OrderDetail.replace('{id}', orderId));
};

/**
 * 获取物流统计数据
 */
export const getLogisticsStats = (params?: {
  userId?: string;
  startDate?: string;
  endDate?: string;
}) => {
  return defHttp.get<LogisticsStats>(LogisticsApi.Stats, { params });
};

/**
 * 获取用户物流订单
 */
export const getUserLogisticsOrders = (
  userId: string,
  params?: {
    status?: LogisticsOrderStatus;
    page?: number;
    size?: number;
  },
) => {
  return defHttp.get<LogisticsOrder[]>(
    LogisticsApi.UserOrders.replace('{userId}', userId),
    { params },
  );
};

/**
 * 确认签收物流订单
 */
export const confirmLogisticsOrder = (orderId: string) => {
  return defHttp.post<LogisticsOrder>(
    `${LogisticsApi.OrderDetail.replace('{id}', orderId)}/confirm`,
  );
};

/**
 * 获取物流订单历史记录
 */
export const getLogisticsOrderHistory = (orderId: string) => {
  return defHttp.get<any[]>(
    `${LogisticsApi.OrderDetail.replace('{id}', orderId)}/history`,
  );
};
