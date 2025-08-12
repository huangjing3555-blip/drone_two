import { requestClient } from '#/api/request';

// ============================================================================
// 数据类型定义
// ============================================================================

interface SystemConfig {
  id: string;
  key: string;
  value: string;
  description: string;
  category: string;
  updatedAt: string;
}

interface SystemStatus {
  status: 'RUNNING' | 'STOPPED' | 'ERROR';
  uptime: number;
  memoryUsage: number;
  cpuUsage: number;
  diskUsage: number;
  activeConnections: number;
  lastUpdate: string;
}

interface UserInfo {
  id: string;
  username: string;
  realName: string;
  email: string;
  phone: string;
  status: number;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

interface RoleInfo {
  id: string;
  roleCode: string;
  roleName: string;
  description: string;
  status: number;
  permissionCodes: string[];
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

interface SystemLog {
  id: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
  source: string;
  timestamp: string;
  userId?: string;
  username?: string;
  ipAddress?: string;
  userAgent?: string;
}

interface BackupInfo {
  id: string;
  name: string;
  description: string;
  size: number;
  type: 'FULL' | 'INCREMENTAL';
  status: 'CREATING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
  completedAt?: string;
}

interface AnalyticsData {
  period: string;
  metrics: {
    totalDrones: number;
    activeDrones: number;
    totalTasks: number;
    completedTasks: number;
    failedTasks: number;
    totalUsers: number;
    activeUsers: number;
    systemErrors: number;
  };
}

// ============================================================================
// API接口函数
// ============================================================================

/**
 * 系统管理相关API
 */
export const systemApi = {
  /**
   * 获取系统配置
   */
  getConfig: () => requestClient.get<SystemConfig[]>('/api/v1/super/system/config'),

  /**
   * 更新系统配置
   */
  updateConfig: (config: Partial<SystemConfig>) => 
    requestClient.put<SystemConfig>('/api/v1/super/system/config', config),

  /**
   * 获取系统状态
   */
  getStatus: () => requestClient.get<SystemStatus>('/api/v1/super/system/status'),

  /**
   * 重启系统
   */
  restartSystem: () => requestClient.post('/api/v1/super/system/restart'),

  /**
   * 获取系统信息
   */
  getSystemInfo: () => requestClient.get('/api/v1/super/system/info'),
};

/**
 * 用户管理相关API
 */
export const userApi = {
  /**
   * 获取用户列表
   */
  getUsers: (params?: { page?: number; size?: number; search?: string }) =>
    requestClient.get('/api/v1/super/users', { params }),

  /**
   * 创建用户
   */
  createUser: (userData: Partial<UserInfo>) =>
    requestClient.post<UserInfo>('/api/v1/super/users', userData),

  /**
   * 更新用户
   */
  updateUser: (userId: string, userData: Partial<UserInfo>) =>
    requestClient.put<UserInfo>(`/api/v1/super/users/${userId}`, userData),

  /**
   * 删除用户
   */
  deleteUser: (userId: string) =>
    requestClient.delete(`/api/v1/super/users/${userId}`),

  /**
   * 为用户分配角色
   */
  assignRoles: (userId: string, roleIds: string[]) =>
    requestClient.post(`/api/v1/super/users/${userId}/roles`, { roleIds }),

  /**
   * 重置用户密码
   */
  resetPassword: (userId: string) =>
    requestClient.post(`/api/v1/super/users/${userId}/reset-password`),

  /**
   * 启用/禁用用户
   */
  toggleUserStatus: (userId: string, status: number) =>
    requestClient.put(`/api/v1/super/users/${userId}/status`, { status }),
};

/**
 * 角色管理相关API
 */
export const roleApi = {
  /**
   * 获取角色列表
   */
  getRoles: (params?: { page?: number; size?: number; search?: string }) =>
    requestClient.get('/api/v1/super/roles', { params }),

  /**
   * 创建角色
   */
  createRole: (roleData: Partial<RoleInfo>) =>
    requestClient.post<RoleInfo>('/api/v1/super/roles', roleData),

  /**
   * 更新角色
   */
  updateRole: (roleId: string, roleData: Partial<RoleInfo>) =>
    requestClient.put<RoleInfo>(`/api/v1/super/roles/${roleId}`, roleData),

  /**
   * 删除角色
   */
  deleteRole: (roleId: string) =>
    requestClient.delete(`/api/v1/super/roles/${roleId}`),

  /**
   * 为角色分配权限
   */
  assignPermissions: (roleId: string, permissionCodes: string[]) =>
    requestClient.post(`/api/v1/super/roles/${roleId}/permissions`, { permissionCodes }),

  /**
   * 获取角色权限
   */
  getRolePermissions: (roleId: string) =>
    requestClient.get(`/api/v1/super/roles/${roleId}/permissions`),

  /**
   * 获取所有权限码
   */
  getAllPermissionCodes: () =>
    requestClient.get('/api/v1/super/permission-codes'),
};

/**
 * 系统日志相关API
 */
export const logApi = {
  /**
   * 获取系统日志
   */
  getLogs: (params?: {
    page?: number;
    size?: number;
    level?: string;
    source?: string;
    startTime?: string;
    endTime?: string;
    search?: string;
  }) => requestClient.get('/api/v1/super/logs', { params }),

  /**
   * 导出日志
   */
  exportLogs: (params?: {
    level?: string;
    source?: string;
    startTime?: string;
    endTime?: string;
    format?: 'csv' | 'json' | 'excel';
  }) => requestClient.get('/api/v1/super/logs/export', { 
    params,
    responseType: 'blob'
  }),

  /**
   * 清除日志
   */
  clearLogs: (params?: {
    level?: string;
    source?: string;
    beforeTime?: string;
  }) => requestClient.delete('/api/v1/super/logs', { params }),

  /**
   * 获取日志统计
   */
  getLogStats: () => requestClient.get('/api/v1/super/logs/stats'),
};

/**
 * 备份恢复相关API
 */
export const backupApi = {
  /**
   * 获取备份列表
   */
  getBackups: (params?: { page?: number; size?: number; type?: string }) =>
    requestClient.get('/api/v1/super/backups', { params }),

  /**
   * 创建备份
   */
  createBackup: (backupData: { name: string; description?: string; type: string }) =>
    requestClient.post<BackupInfo>('/api/v1/super/backups', backupData),

  /**
   * 删除备份
   */
  deleteBackup: (backupId: string) =>
    requestClient.delete(`/api/v1/super/backups/${backupId}`),

  /**
   * 下载备份
   */
  downloadBackup: (backupId: string) =>
    requestClient.get(`/api/v1/super/backups/${backupId}/download`, {
      responseType: 'blob'
    }),

  /**
   * 恢复备份
   */
  restoreBackup: (backupId: string) =>
    requestClient.post(`/api/v1/super/backups/${backupId}/restore`),

  /**
   * 获取备份状态
   */
  getBackupStatus: (backupId: string) =>
    requestClient.get(`/api/v1/super/backups/${backupId}/status`),
};

/**
 * 数据分析相关API
 */
export const analyticsApi = {
  /**
   * 获取系统概览数据
   */
  getOverview: (period: string = '7d') =>
    requestClient.get<AnalyticsData>(`/api/v1/super/analytics/overview`, {
      params: { period }
    }),

  /**
   * 获取用户活跃度数据
   */
  getUserActivity: (params?: { startDate?: string; endDate?: string }) =>
    requestClient.get('/api/v1/super/analytics/user-activity', { params }),

  /**
   * 获取任务执行数据
   */
  getTaskExecution: (params?: { startDate?: string; endDate?: string }) =>
    requestClient.get('/api/v1/super/analytics/task-execution', { params }),

  /**
   * 获取无人机使用数据
   */
  getDroneUsage: (params?: { startDate?: string; endDate?: string }) =>
    requestClient.get('/api/v1/super/analytics/drone-usage', { params }),

  /**
   * 获取系统性能数据
   */
  getSystemPerformance: (params?: { startDate?: string; endDate?: string }) =>
    requestClient.get('/api/v1/super/analytics/system-performance', { params }),

  /**
   * 导出分析报告
   */
  exportReport: (params: {
    type: string;
    startDate?: string;
    endDate?: string;
    format?: 'pdf' | 'excel' | 'csv';
  }) => requestClient.get('/api/v1/super/analytics/export', {
    params,
    responseType: 'blob'
  }),
};

/**
 * 紧急控制相关API
 */
export const emergencyApi = {
  /**
   * 紧急停止所有无人机
   */
  emergencyStopAll: () =>
    requestClient.post('/api/v1/super/emergency/stop-all'),

  /**
   * 紧急降落所有无人机
   */
  emergencyLandAll: () =>
    requestClient.post('/api/v1/super/emergency/land-all'),

  /**
   * 获取紧急控制状态
   */
  getEmergencyStatus: () =>
    requestClient.get('/api/v1/super/emergency/status'),

  /**
   * 发送紧急命令
   */
  sendEmergencyCommand: (command: {
    type: string;
    target: string;
    parameters?: Record<string, any>;
  }) => requestClient.post('/api/v1/super/emergency/command', command),
};

/**
 * 系统监控相关API
 */
export const monitorApi = {
  /**
   * 获取实时监控数据
   */
  getRealTimeData: () =>
    requestClient.get('/api/v1/super/monitor/realtime'),

  /**
   * 获取系统资源使用情况
   */
  getResourceUsage: () =>
    requestClient.get('/api/v1/super/monitor/resources'),

  /**
   * 获取网络连接状态
   */
  getNetworkStatus: () =>
    requestClient.get('/api/v1/super/monitor/network'),

  /**
   * 获取数据库状态
   */
  getDatabaseStatus: () =>
    requestClient.get('/api/v1/super/monitor/database'),

  /**
   * 获取MQTT连接状态
   */
  getMqttStatus: () =>
    requestClient.get('/api/v1/super/monitor/mqtt'),

  /**
   * 获取WebSocket连接状态
   */
  getWebSocketStatus: () =>
    requestClient.get('/api/v1/super/monitor/websocket'),
};

// ============================================================================
// 导出类型
// ============================================================================

export type {
  SystemConfig,
  SystemStatus,
  UserInfo,
  RoleInfo,
  SystemLog,
  BackupInfo,
  AnalyticsData,
};

