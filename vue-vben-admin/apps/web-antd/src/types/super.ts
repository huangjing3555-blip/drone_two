// ============================================================================
// Super角色权限码定义
// ============================================================================

/**
 * Super角色权限码枚举
 * 对应后端DataInitializer.java中定义的权限码
 */
export enum SuperPermissionCode {
  // 基础权限码
  AC_100100 = 'AC_100100', // Super权限码1
  AC_100110 = 'AC_100110', // Super权限码2
  AC_100120 = 'AC_100120', // Super权限码3
  AC_100010 = 'AC_100010', // 管理员权限码1（Super也拥有）
}

/**
 * Super角色操作权限枚举
 */
export enum SuperOperationCode {
  // 系统管理权限
  SYSTEM_MANAGE = 'SYSTEM_MANAGE',
  SYSTEM_CONFIG = 'SYSTEM_CONFIG',
  SYSTEM_MONITOR = 'SYSTEM_MONITOR',
  
  // 用户管理权限
  USER_CREATE = 'USER_CREATE',
  USER_READ = 'USER_READ',
  USER_UPDATE = 'USER_UPDATE',
  USER_DELETE = 'USER_DELETE',
  USER_ASSIGN_ROLE = 'USER_ASSIGN_ROLE',
  
  // 角色管理权限
  ROLE_CREATE = 'ROLE_CREATE',
  ROLE_READ = 'ROLE_READ',
  ROLE_UPDATE = 'ROLE_UPDATE',
  ROLE_DELETE = 'ROLE_DELETE',
  ROLE_ASSIGN_PERMISSION = 'ROLE_ASSIGN_PERMISSION',
  
  // 无人机管理权限
  DRONE_CREATE = 'DRONE_CREATE',
  DRONE_READ = 'DRONE_READ',
  DRONE_UPDATE = 'DRONE_UPDATE',
  DRONE_DELETE = 'DRONE_DELETE',
  DRONE_CONTROL = 'DRONE_CONTROL',
  DRONE_MONITOR = 'DRONE_MONITOR',
  DRONE_EMERGENCY = 'DRONE_EMERGENCY',
  
  // 地理围栏管理权限
  GEOFENCE_CREATE = 'GEOFENCE_CREATE',
  GEOFENCE_READ = 'GEOFENCE_READ',
  GEOFENCE_UPDATE = 'GEOFENCE_UPDATE',
  GEOFENCE_DELETE = 'GEOFENCE_DELETE',
  GEOFENCE_ASSIGN = 'GEOFENCE_ASSIGN',
  
  // 任务管理权限
  TASK_CREATE = 'TASK_CREATE',
  TASK_READ = 'TASK_READ',
  TASK_UPDATE = 'TASK_UPDATE',
  TASK_DELETE = 'TASK_DELETE',
  TASK_ASSIGN = 'TASK_ASSIGN',
  TASK_MONITOR = 'TASK_MONITOR',
  
  // 系统日志权限
  LOG_READ = 'LOG_READ',
  LOG_EXPORT = 'LOG_EXPORT',
  LOG_CLEAR = 'LOG_CLEAR',
  
  // 紧急控制权限
  EMERGENCY_STOP_ALL = 'EMERGENCY_STOP_ALL',
  EMERGENCY_LAND_ALL = 'EMERGENCY_LAND_ALL',
  EMERGENCY_CONTROL = 'EMERGENCY_CONTROL',
  
  // 数据分析权限
  ANALYTICS_READ = 'ANALYTICS_READ',
  ANALYTICS_EXPORT = 'ANALYTICS_EXPORT',
  ANALYTICS_DELETE = 'ANALYTICS_DELETE',
  
  // 备份恢复权限
  BACKUP_CREATE = 'BACKUP_CREATE',
  BACKUP_READ = 'BACKUP_READ',
  BACKUP_DELETE = 'BACKUP_DELETE',
  RESTORE_EXECUTE = 'RESTORE_EXECUTE',
}

/**
 * Super角色菜单权限配置
 */
export const SUPER_MENU_PERMISSIONS = {
  // 超级管理员仪表板
  SUPER_DASHBOARD: [SuperOperationCode.SYSTEM_MONITOR],
  
  // 系统管理
  SYSTEM_MANAGEMENT: [
    SuperOperationCode.SYSTEM_MANAGE,
    SuperOperationCode.SYSTEM_CONFIG,
    SuperOperationCode.SYSTEM_MONITOR,
  ],
  
  // 用户管理
  USER_MANAGEMENT: [
    SuperOperationCode.USER_CREATE,
    SuperOperationCode.USER_READ,
    SuperOperationCode.USER_UPDATE,
    SuperOperationCode.USER_DELETE,
    SuperOperationCode.USER_ASSIGN_ROLE,
  ],
  
  // 角色权限管理
  ROLE_MANAGEMENT: [
    SuperOperationCode.ROLE_CREATE,
    SuperOperationCode.ROLE_READ,
    SuperOperationCode.ROLE_UPDATE,
    SuperOperationCode.ROLE_DELETE,
    SuperOperationCode.ROLE_ASSIGN_PERMISSION,
  ],
  
  // 无人机机队管理
  DRONE_FLEET_MANAGEMENT: [
    SuperOperationCode.DRONE_CREATE,
    SuperOperationCode.DRONE_READ,
    SuperOperationCode.DRONE_UPDATE,
    SuperOperationCode.DRONE_DELETE,
    SuperOperationCode.DRONE_CONTROL,
    SuperOperationCode.DRONE_MONITOR,
  ],
  
  // 地理围栏管理
  GEOFENCE_MANAGEMENT: [
    SuperOperationCode.GEOFENCE_CREATE,
    SuperOperationCode.GEOFENCE_READ,
    SuperOperationCode.GEOFENCE_UPDATE,
    SuperOperationCode.GEOFENCE_DELETE,
    SuperOperationCode.GEOFENCE_ASSIGN,
  ],
  
  // 任务管理
  TASK_MANAGEMENT: [
    SuperOperationCode.TASK_CREATE,
    SuperOperationCode.TASK_READ,
    SuperOperationCode.TASK_UPDATE,
    SuperOperationCode.TASK_DELETE,
    SuperOperationCode.TASK_ASSIGN,
    SuperOperationCode.TASK_MONITOR,
  ],
  
  // 系统日志
  SYSTEM_LOGS: [
    SuperOperationCode.LOG_READ,
    SuperOperationCode.LOG_EXPORT,
    SuperOperationCode.LOG_CLEAR,
  ],
  
  // 紧急控制
  EMERGENCY_CONTROL: [
    SuperOperationCode.EMERGENCY_STOP_ALL,
    SuperOperationCode.EMERGENCY_LAND_ALL,
    SuperOperationCode.EMERGENCY_CONTROL,
  ],
  
  // 系统监控
  SYSTEM_MONITOR: [
    SuperOperationCode.SYSTEM_MONITOR,
    SuperOperationCode.DRONE_MONITOR,
    SuperOperationCode.TASK_MONITOR,
  ],
  
  // 数据分析
  DATA_ANALYTICS: [
    SuperOperationCode.ANALYTICS_READ,
    SuperOperationCode.ANALYTICS_EXPORT,
    SuperOperationCode.ANALYTICS_DELETE,
  ],
  
  // 备份恢复
  BACKUP_RESTORE: [
    SuperOperationCode.BACKUP_CREATE,
    SuperOperationCode.BACKUP_READ,
    SuperOperationCode.BACKUP_DELETE,
    SuperOperationCode.RESTORE_EXECUTE,
  ],
};

/**
 * Super角色API权限配置
 */
export const SUPER_API_PERMISSIONS = {
  // 系统管理API
  SYSTEM: {
    GET_CONFIG: [SuperOperationCode.SYSTEM_CONFIG],
    UPDATE_CONFIG: [SuperOperationCode.SYSTEM_CONFIG],
    GET_STATUS: [SuperOperationCode.SYSTEM_MONITOR],
    RESTART_SYSTEM: [SuperOperationCode.SYSTEM_MANAGE],
  },
  
  // 用户管理API
  USER: {
    CREATE: [SuperOperationCode.USER_CREATE],
    READ: [SuperOperationCode.USER_READ],
    UPDATE: [SuperOperationCode.USER_UPDATE],
    DELETE: [SuperOperationCode.USER_DELETE],
    ASSIGN_ROLE: [SuperOperationCode.USER_ASSIGN_ROLE],
  },
  
  // 角色管理API
  ROLE: {
    CREATE: [SuperOperationCode.ROLE_CREATE],
    READ: [SuperOperationCode.ROLE_READ],
    UPDATE: [SuperOperationCode.ROLE_UPDATE],
    DELETE: [SuperOperationCode.ROLE_DELETE],
    ASSIGN_PERMISSION: [SuperOperationCode.ROLE_ASSIGN_PERMISSION],
  },
  
  // 无人机管理API
  DRONE: {
    CREATE: [SuperOperationCode.DRONE_CREATE],
    READ: [SuperOperationCode.DRONE_READ],
    UPDATE: [SuperOperationCode.DRONE_UPDATE],
    DELETE: [SuperOperationCode.DRONE_DELETE],
    CONTROL: [SuperOperationCode.DRONE_CONTROL],
    MONITOR: [SuperOperationCode.DRONE_MONITOR],
    EMERGENCY: [SuperOperationCode.DRONE_EMERGENCY],
  },
  
  // 地理围栏API
  GEOFENCE: {
    CREATE: [SuperOperationCode.GEOFENCE_CREATE],
    READ: [SuperOperationCode.GEOFENCE_READ],
    UPDATE: [SuperOperationCode.GEOFENCE_UPDATE],
    DELETE: [SuperOperationCode.GEOFENCE_DELETE],
    ASSIGN: [SuperOperationCode.GEOFENCE_ASSIGN],
  },
  
  // 任务管理API
  TASK: {
    CREATE: [SuperOperationCode.TASK_CREATE],
    READ: [SuperOperationCode.TASK_READ],
    UPDATE: [SuperOperationCode.TASK_UPDATE],
    DELETE: [SuperOperationCode.TASK_DELETE],
    ASSIGN: [SuperOperationCode.TASK_ASSIGN],
    MONITOR: [SuperOperationCode.TASK_MONITOR],
  },
  
  // 系统日志API
  LOG: {
    READ: [SuperOperationCode.LOG_READ],
    EXPORT: [SuperOperationCode.LOG_EXPORT],
    CLEAR: [SuperOperationCode.LOG_CLEAR],
  },
  
  // 紧急控制API
  EMERGENCY: {
    STOP_ALL: [SuperOperationCode.EMERGENCY_STOP_ALL],
    LAND_ALL: [SuperOperationCode.EMERGENCY_LAND_ALL],
    CONTROL: [SuperOperationCode.EMERGENCY_CONTROL],
  },
  
  // 数据分析API
  ANALYTICS: {
    READ: [SuperOperationCode.ANALYTICS_READ],
    EXPORT: [SuperOperationCode.ANALYTICS_EXPORT],
    DELETE: [SuperOperationCode.ANALYTICS_DELETE],
  },
  
  // 备份恢复API
  BACKUP: {
    CREATE: [SuperOperationCode.BACKUP_CREATE],
    READ: [SuperOperationCode.BACKUP_READ],
    DELETE: [SuperOperationCode.BACKUP_DELETE],
    RESTORE: [SuperOperationCode.RESTORE_EXECUTE],
  },
};

/**
 * 检查用户是否具有指定权限
 * @param userPermissions 用户权限列表
 * @param requiredPermissions 所需权限列表
 * @returns 是否具有权限
 */
export function hasSuperPermission(
  userPermissions: string[],
  requiredPermissions: SuperOperationCode[]
): boolean {
  return requiredPermissions.some(permission => 
    userPermissions.includes(permission)
  );
}

/**
 * 检查用户是否具有指定API权限
 * @param userPermissions 用户权限列表
 * @param apiPath API路径
 * @param method HTTP方法
 * @returns 是否具有权限
 */
export function hasSuperApiPermission(
  userPermissions: string[],
  apiPath: string,
  method: string
): boolean {
  // 这里可以根据API路径和方法映射到具体的权限
  // 简化实现，实际项目中需要更详细的权限映射
  return userPermissions.some(permission => 
    Object.values(SuperOperationCode).includes(permission as SuperOperationCode)
  );
}

/**
 * Super角色权限码映射
 */
export const SUPER_PERMISSION_MAP = {
  [SuperPermissionCode.AC_100100]: [
    SuperOperationCode.SYSTEM_MANAGE,
    SuperOperationCode.SYSTEM_CONFIG,
    SuperOperationCode.SYSTEM_MONITOR,
  ],
  [SuperPermissionCode.AC_100110]: [
    SuperOperationCode.USER_CREATE,
    SuperOperationCode.USER_READ,
    SuperOperationCode.USER_UPDATE,
    SuperOperationCode.USER_DELETE,
    SuperOperationCode.USER_ASSIGN_ROLE,
    SuperOperationCode.ROLE_CREATE,
    SuperOperationCode.ROLE_READ,
    SuperOperationCode.ROLE_UPDATE,
    SuperOperationCode.ROLE_DELETE,
    SuperOperationCode.ROLE_ASSIGN_PERMISSION,
  ],
  [SuperPermissionCode.AC_100120]: [
    SuperOperationCode.DRONE_CREATE,
    SuperOperationCode.DRONE_READ,
    SuperOperationCode.DRONE_UPDATE,
    SuperOperationCode.DRONE_DELETE,
    SuperOperationCode.DRONE_CONTROL,
    SuperOperationCode.DRONE_MONITOR,
    SuperOperationCode.DRONE_EMERGENCY,
    SuperOperationCode.GEOFENCE_CREATE,
    SuperOperationCode.GEOFENCE_READ,
    SuperOperationCode.GEOFENCE_UPDATE,
    SuperOperationCode.GEOFENCE_DELETE,
    SuperOperationCode.GEOFENCE_ASSIGN,
  ],
  [SuperPermissionCode.AC_100010]: [
    SuperOperationCode.TASK_CREATE,
    SuperOperationCode.TASK_READ,
    SuperOperationCode.TASK_UPDATE,
    SuperOperationCode.TASK_DELETE,
    SuperOperationCode.TASK_ASSIGN,
    SuperOperationCode.TASK_MONITOR,
    SuperOperationCode.LOG_READ,
    SuperOperationCode.LOG_EXPORT,
    SuperOperationCode.LOG_CLEAR,
    SuperOperationCode.EMERGENCY_STOP_ALL,
    SuperOperationCode.EMERGENCY_LAND_ALL,
    SuperOperationCode.EMERGENCY_CONTROL,
    SuperOperationCode.ANALYTICS_READ,
    SuperOperationCode.ANALYTICS_EXPORT,
    SuperOperationCode.ANALYTICS_DELETE,
    SuperOperationCode.BACKUP_CREATE,
    SuperOperationCode.BACKUP_READ,
    SuperOperationCode.BACKUP_DELETE,
    SuperOperationCode.RESTORE_EXECUTE,
  ],
};



