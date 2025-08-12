import { requestClient } from '#/api/request';

// 类型定义
export type UUID = string;

export interface Order {
  id: string;
  orderId: string;
  droneId: string;
  userId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  deliveryFrom: string;
  deliveryTo: string;
  deliveryTime: string;
  createdAt: string;
  updatedAt: string;
  description?: string;
}

export interface OrderListResponse {
  content: Order[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

/**
 * 获取用户订单列表
 * @param userId 用户ID
 * @param page 页码
 * @param size 每页大小
 * @returns 订单列表
 */
export async function getUserOrders(
  userId: string,
  page: number = 0,
  size: number = 20,
): Promise<OrderListResponse> {
  try {
    const response = await requestClient.get<OrderListResponse>(
      `/api/v1/logistics/users/${userId}/deliveries`,
      {
        params: {
          page,
          size,
        },
      },
    );
    return response;
  } catch (error) {
    console.error('获取用户订单失败:', error);
    throw error;
  }
}

/**
 * 获取订单详情
 * @param orderId 订单ID
 * @returns 订单详情
 */
export async function getOrderDetails(orderId: string): Promise<Order | null> {
  try {
    const response = await requestClient.get<Order>(
      `/api/v1/logistics/orders/${orderId}`,
    );
    return response;
  } catch (error) {
    console.error('获取订单详情失败:', error);
    return null;
  }
}

/**
 * 获取用户最近的订单
 * @param userId 用户ID
 * @param limit 限制数量
 * @returns 最近的订单列表
 */
export async function getRecentOrders(
  userId: string,
  limit: number = 5,
): Promise<Order[]> {
  try {
    const response = await getUserOrders(userId, 0, limit);
    return response.content;
  } catch (error) {
    console.error('获取最近订单失败:', error);
    return [];
  }
}

/**
 * 检查订单是否可以评价
 * @param orderId 订单ID
 * @returns 是否可以评价
 */
export async function canRateOrder(orderId: string): Promise<boolean> {
  try {
    const order = await getOrderDetails(orderId);
    return order?.status === 'completed';
  } catch (error) {
    console.error('检查订单评价状态失败:', error);
    return false;
  }
}
