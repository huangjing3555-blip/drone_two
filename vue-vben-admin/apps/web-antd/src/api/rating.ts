import { requestClient } from '#/api/request';

// 类型定义
export type UUID = string;

export interface RatingRequest {
  orderId: string;
  droneId: string;
  userId: string;
  speedRating: number;
  accuracyRating: number;
  packagingRating: number;
  attitudeRating: number;
  comment?: string;
}

export interface OrderRating {
  id: string;
  orderId: string;
  droneId: string;
  userId: string;
  speedRating: number;
  accuracyRating: number;
  packagingRating: number;
  attitudeRating: number;
  comment?: string;
  averageRating: number;
  ratingTime: string;
  deliveryTime: string;
  deliveryFrom: string;
  deliveryTo: string;
  deliveryStatus: string;
}

export interface RatingStats {
  totalRatings: number;
  averageRating: number;
  ratingDistribution: Record<string, number>;
}

/**
 * 提交订单评价
 * @param ratingRequest 评价请求数据
 * @returns 评价结果
 */
export async function submitOrderRating(
  ratingRequest: RatingRequest,
): Promise<OrderRating> {
  try {
    const response = await requestClient.post<OrderRating>(
      '/api/v1/ratings/submit',
      ratingRequest,
    );
    return response;
  } catch (error) {
    console.error('提交评价失败:', error);
    throw error;
  }
}

/**
 * 获取订单评价
 * @param orderId 订单ID
 * @returns 评价数据
 */
export async function getOrderRating(
  orderId: string,
): Promise<OrderRating | null> {
  try {
    const response = await requestClient.get<OrderRating>(
      `/api/v1/ratings/orders/${orderId}`,
    );
    return response;
  } catch (error) {
    console.error('获取订单评价失败:', error);
    return null;
  }
}

/**
 * 获取用户的所有评价
 * @param userId 用户ID
 * @param page 页码
 * @param size 每页大小
 * @returns 评价列表
 */
export async function getUserRatings(
  userId: string,
  page: number = 0,
  size: number = 20,
): Promise<{
  content: OrderRating[];
  totalElements: number;
  totalPages: number;
}> {
  try {
    const response = await requestClient.get<{
      content: OrderRating[];
      totalElements: number;
      totalPages: number;
      size: number;
      number: number;
    }>(`/api/v1/ratings/users/${userId}`, {
      params: { page, size },
    });

    return {
      content: response.content,
      totalElements: response.totalElements,
      totalPages: response.totalPages,
    };
  } catch (error) {
    console.error('获取用户评价失败:', error);
    // 返回空数据
    return {
      content: [],
      totalElements: 0,
      totalPages: 0,
    };
  }
}

/**
 * 获取无人机的所有评价
 * @param droneId 无人机ID
 * @param page 页码
 * @param size 每页大小
 * @returns 评价列表
 */
export async function getDroneRatings(
  droneId: string,
  page: number = 0,
  size: number = 20,
): Promise<{
  content: OrderRating[];
  totalElements: number;
  totalPages: number;
}> {
  try {
    const response = await requestClient.get<{
      content: OrderRating[];
      totalElements: number;
      totalPages: number;
      size: number;
      number: number;
    }>(`/api/v1/ratings/drones/${droneId}`, {
      params: { page, size },
    });

    return {
      content: response.content,
      totalElements: response.totalElements,
      totalPages: response.totalPages,
    };
  } catch (error) {
    console.error('获取无人机评价失败:', error);
    // 返回空数据
    return {
      content: [],
      totalElements: 0,
      totalPages: 0,
    };
  }
}

/**
 * 检查订单是否已评价
 * @param orderId 订单ID
 * @returns 是否已评价
 */
export async function isOrderRated(orderId: string): Promise<boolean> {
  try {
    const response = await requestClient.get<{ rated: boolean }>(
      `/api/v1/ratings/orders/${orderId}/rated`,
    );
    return response.rated;
  } catch (error) {
    console.error('检查订单评价状态失败:', error);
    return false;
  }
}

/**
 * 获取订单的平均评分
 * @param orderId 订单ID
 * @returns 平均评分
 */
export async function getOrderAverageRating(
  orderId: string,
): Promise<number | null> {
  try {
    const response = await requestClient.get<{ averageRating: number }>(
      `/api/v1/ratings/orders/${orderId}/average`,
    );
    return response.averageRating;
  } catch (error) {
    console.error('获取订单平均评分失败:', error);
    return null;
  }
}

/**
 * 获取无人机的平均评分
 * @param droneId 无人机ID
 * @returns 平均评分
 */
export async function getDroneAverageRating(droneId: string): Promise<number> {
  try {
    const response = await requestClient.get<{ averageRating: number }>(
      `/api/v1/ratings/drones/${droneId}/average`,
    );
    return response.averageRating;
  } catch (error) {
    console.error('获取无人机平均评分失败:', error);
    return 0;
  }
}

/**
 * 删除评价
 * @param ratingId 评价ID
 * @returns 是否删除成功
 */
export async function deleteRating(ratingId: string): Promise<boolean> {
  try {
    await requestClient.delete(`/api/v1/ratings/${ratingId}`);
    return true;
  } catch (error) {
    console.error('删除评价失败:', error);
    return false;
  }
}

/**
 * 获取评价统计信息
 * @returns 评价统计
 */
export async function getRatingStats(): Promise<RatingStats> {
  try {
    const response = await requestClient.get<RatingStats>(
      '/api/v1/ratings/stats',
    );
    return response;
  } catch (error) {
    console.error('获取评价统计失败:', error);
    // 返回默认统计
    return {
      totalRatings: 0,
      averageRating: 0,
      ratingDistribution: {
        '5星': 0,
        '4星': 0,
        '3星': 0,
        '2星': 0,
        '1星': 0,
      },
    };
  }
}

/**
 * 格式化评分显示
 * @param rating 评分
 * @returns 格式化后的评分
 */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

/**
 * 获取评分等级
 * @param rating 评分
 * @returns 评分等级
 */
export function getRatingLevel(rating: number): string {
  if (rating >= 4.5) return '优秀';
  if (rating >= 4.0) return '良好';
  if (rating >= 3.0) return '一般';
  if (rating >= 2.0) return '较差';
  return '很差';
}

/**
 * 获取评分颜色
 * @param rating 评分
 * @returns 颜色值
 */
export function getRatingColor(rating: number): string {
  if (rating >= 4.5) return '#52c41a';
  if (rating >= 4.0) return '#1890ff';
  if (rating >= 3.0) return '#faad14';
  if (rating >= 2.0) return '#fa8c16';
  return '#f5222d';
}
