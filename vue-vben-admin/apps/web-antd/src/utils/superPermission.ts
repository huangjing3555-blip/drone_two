import { useUserStore } from '@vben/stores';
import { SUPER_PERMISSION_MAP, SuperOperationCode, SuperPermissionCode } from '#/types/super';

/**
 * Super角色权限检查工具类
 */
export class SuperPermissionChecker {
  private userStore = useUserStore();

  /**
   * 获取当前用户的权限码列表
   */
  private getUserPermissionCodes(): string[] {
    const userInfo = this.userStore.userInfo;
    if (!userInfo || !userInfo.roles) {
      return [];
    }
    
    // 这里应该从后端获取用户的权限码列表
    // 暂时返回基于角色的权限码
    if (userInfo.roles.includes('super')) {
      return Object.values(SuperPermissionCode);
    }
    
    return [];
  }

  /**
   * 获取当前用户的操作权限列表
   */
  private getUserOperationCodes(): string[] {
    const permissionCodes = this.getUserPermissionCodes();
    const operationCodes: string[] = [];
    
    permissionCodes.forEach(code => {
      const operations = SUPER_PERMISSION_MAP[code as SuperPermissionCode];
      if (operations) {
        operationCodes.push(...operations);
      }
    });
    
    return [...new Set(operationCodes)]; // 去重
  }

  /**
   * 检查用户是否具有指定操作权限
   * @param operationCode 操作权限码
   * @returns 是否具有权限
   */
  hasOperation(operationCode: SuperOperationCode): boolean {
    const userOperations = this.getUserOperationCodes();
    return userOperations.includes(operationCode);
  }

  /**
   * 检查用户是否具有指定权限码
   * @param permissionCode 权限码
   * @returns 是否具有权限
   */
  hasPermissionCode(permissionCode: SuperPermissionCode): boolean {
    const userPermissions = this.getUserPermissionCodes();
    return userPermissions.includes(permissionCode);
  }

  /**
   * 检查用户是否具有多个操作权限中的任意一个
   * @param operationCodes 操作权限码数组
   * @returns 是否具有权限
   */
  hasAnyOperation(operationCodes: SuperOperationCode[]): boolean {
    return operationCodes.some(code => this.hasOperation(code));
  }

  /**
   * 检查用户是否具有所有指定的操作权限
   * @param operationCodes 操作权限码数组
   * @returns 是否具有权限
   */
  hasAllOperations(operationCodes: SuperOperationCode[]): boolean {
    return operationCodes.every(code => this.hasOperation(code));
  }

  /**
   * 检查用户是否为super角色
   * @returns 是否为super角色
   */
  isSuperRole(): boolean {
    const userInfo = this.userStore.userInfo;
    return userInfo?.roles?.includes('super') ?? false;
  }

  /**
   * 获取用户的所有操作权限
   * @returns 操作权限列表
   */
  getAllOperations(): string[] {
    return this.getUserOperationCodes();
  }

  /**
   * 获取用户的所有权限码
   * @returns 权限码列表
   */
  getAllPermissionCodes(): string[] {
    return this.getUserPermissionCodes();
  }
}

/**
 * 创建权限检查器实例
 */
export function createSuperPermissionChecker(): SuperPermissionChecker {
  return new SuperPermissionChecker();
}

/**
 * 权限检查装饰器（用于Vue组件）
 */
export function requireSuperPermission(operationCode: SuperOperationCode) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    
    descriptor.value = function (...args: any[]) {
      const checker = createSuperPermissionChecker();
      if (!checker.hasOperation(operationCode)) {
        throw new Error(`权限不足: 需要 ${operationCode} 权限`);
      }
      return originalMethod.apply(this, args);
    };
    
    return descriptor;
  };
}

/**
 * 权限检查指令（用于Vue模板）
 */
export const superPermissionDirective = {
  mounted(el: HTMLElement, binding: any) {
    const checker = createSuperPermissionChecker();
    const operationCode = binding.value;
    
    if (!checker.hasOperation(operationCode)) {
      el.style.display = 'none';
    }
  },
  
  updated(el: HTMLElement, binding: any) {
    const checker = createSuperPermissionChecker();
    const operationCode = binding.value;
    
    if (checker.hasOperation(operationCode)) {
      el.style.display = '';
    } else {
      el.style.display = 'none';
    }
  }
};

/**
 * 权限检查组合式函数
 */
export function useSuperPermission() {
  const checker = createSuperPermissionChecker();
  
  return {
    hasOperation: checker.hasOperation.bind(checker),
    hasPermissionCode: checker.hasPermissionCode.bind(checker),
    hasAnyOperation: checker.hasAnyOperation.bind(checker),
    hasAllOperations: checker.hasAllOperations.bind(checker),
    isSuperRole: checker.isSuperRole.bind(checker),
    getAllOperations: checker.getAllOperations.bind(checker),
    getAllPermissionCodes: checker.getAllPermissionCodes.bind(checker),
  };
}

/**
 * 权限检查工具函数
 */
export const superPermissionUtils = {
  /**
   * 检查当前用户是否具有指定权限
   */
  checkPermission(operationCode: SuperOperationCode): boolean {
    const checker = createSuperPermissionChecker();
    return checker.hasOperation(operationCode);
  },

  /**
   * 检查当前用户是否为super角色
   */
  isSuperUser(): boolean {
    const checker = createSuperPermissionChecker();
    return checker.isSuperRole();
  },

  /**
   * 获取权限描述
   */
  getPermissionDescription(operationCode: SuperOperationCode): string {
    const descriptions: Record<SuperOperationCode, string> = {
      [SuperOperationCode.SYSTEM_MANAGE]: '系统管理',
      [SuperOperationCode.SYSTEM_CONFIG]: '系统配置',
      [SuperOperationCode.SYSTEM_MONITOR]: '系统监控',
      [SuperOperationCode.USER_CREATE]: '创建用户',
      [SuperOperationCode.USER_READ]: '查看用户',
      [SuperOperationCode.USER_UPDATE]: '更新用户',
      [SuperOperationCode.USER_DELETE]: '删除用户',
      [SuperOperationCode.USER_ASSIGN_ROLE]: '分配角色',
      [SuperOperationCode.ROLE_CREATE]: '创建角色',
      [SuperOperationCode.ROLE_READ]: '查看角色',
      [SuperOperationCode.ROLE_UPDATE]: '更新角色',
      [SuperOperationCode.ROLE_DELETE]: '删除角色',
      [SuperOperationCode.ROLE_ASSIGN_PERMISSION]: '分配权限',
      [SuperOperationCode.DRONE_CREATE]: '创建无人机',
      [SuperOperationCode.DRONE_READ]: '查看无人机',
      [SuperOperationCode.DRONE_UPDATE]: '更新无人机',
      [SuperOperationCode.DRONE_DELETE]: '删除无人机',
      [SuperOperationCode.DRONE_CONTROL]: '控制无人机',
      [SuperOperationCode.DRONE_MONITOR]: '监控无人机',
      [SuperOperationCode.DRONE_EMERGENCY]: '紧急控制无人机',
      [SuperOperationCode.GEOFENCE_CREATE]: '创建地理围栏',
      [SuperOperationCode.GEOFENCE_READ]: '查看地理围栏',
      [SuperOperationCode.GEOFENCE_UPDATE]: '更新地理围栏',
      [SuperOperationCode.GEOFENCE_DELETE]: '删除地理围栏',
      [SuperOperationCode.GEOFENCE_ASSIGN]: '分配地理围栏',
      [SuperOperationCode.TASK_CREATE]: '创建任务',
      [SuperOperationCode.TASK_READ]: '查看任务',
      [SuperOperationCode.TASK_UPDATE]: '更新任务',
      [SuperOperationCode.TASK_DELETE]: '删除任务',
      [SuperOperationCode.TASK_ASSIGN]: '分配任务',
      [SuperOperationCode.TASK_MONITOR]: '监控任务',
      [SuperOperationCode.LOG_READ]: '查看日志',
      [SuperOperationCode.LOG_EXPORT]: '导出日志',
      [SuperOperationCode.LOG_CLEAR]: '清除日志',
      [SuperOperationCode.EMERGENCY_STOP_ALL]: '紧急停止所有',
      [SuperOperationCode.EMERGENCY_LAND_ALL]: '紧急降落所有',
      [SuperOperationCode.EMERGENCY_CONTROL]: '紧急控制',
      [SuperOperationCode.ANALYTICS_READ]: '查看分析',
      [SuperOperationCode.ANALYTICS_EXPORT]: '导出分析',
      [SuperOperationCode.ANALYTICS_DELETE]: '删除分析',
      [SuperOperationCode.BACKUP_CREATE]: '创建备份',
      [SuperOperationCode.BACKUP_READ]: '查看备份',
      [SuperOperationCode.BACKUP_DELETE]: '删除备份',
      [SuperOperationCode.RESTORE_EXECUTE]: '执行恢复',
    };
    
    return descriptions[operationCode] || '未知权限';
  },
};

