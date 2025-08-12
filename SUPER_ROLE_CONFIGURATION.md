# Super角色完整配置文档

## 概述

本文档详细说明了super角色（超级管理员）的完整配置，包括权限码、路由、API接口和操作权限。

## 1. 后端权限码配置

### 1.1 权限码定义

在 `backend/src/main/java/com/huang/backend/config/DataInitializer.java` 中定义了以下权限码：

```java
// Super角色权限码
PermissionCode ac100100 = createPermissionCode("AC_100100", "Super系统管理权限");
PermissionCode ac100110 = createPermissionCode("AC_100110", "Super用户角色管理权限");
PermissionCode ac100120 = createPermissionCode("AC_100120", "Super无人机地理围栏管理权限");
PermissionCode ac100130 = createPermissionCode("AC_100130", "Super任务日志管理权限");
PermissionCode ac100140 = createPermissionCode("AC_100140", "Super紧急控制权限");
PermissionCode ac100150 = createPermissionCode("AC_100150", "Super数据分析权限");
PermissionCode ac100160 = createPermissionCode("AC_100160", "Super备份恢复权限");

// Admin角色权限码（Super也拥有）
PermissionCode ac100010 = createPermissionCode("AC_100010", "Admin任务管理权限");
PermissionCode ac100020 = createPermissionCode("AC_100020", "Admin无人机控制权限");
PermissionCode ac100030 = createPermissionCode("AC_100030", "Admin飞行记录权限");

// User角色权限码（Super也拥有）
PermissionCode ac1000001 = createPermissionCode("AC_1000001", "User基础查看权限");
PermissionCode ac1000002 = createPermissionCode("AC_1000002", "User服务访问权限");
```

### 1.2 权限码分配

```java
// Super角色拥有所有权限
superRole.getPermissionCodes().addAll(Set.of(
    ac100100, ac100110, ac100120, ac100130, ac100140, ac100150, ac100160,
    ac100010, ac100020, ac100030, ac1000001, ac1000002
));
```

### 1.3 菜单权限分配

```java
// Super角色拥有所有菜单权限
superRole.getMenus().addAll(Set.of(
    dashboardMenu, analyticsMenu, workspaceMenu, demosMenu, 
    accessDemosMenu, pageControlMenu, buttonControlMenu, menuVisible403Menu, superVisibleMenu,
    pilotMenu, pilotTaskMenu, pilotDroneMenu, pilotRecordsMenu, pilotPlanMenu, pilotCommMenu, pilotProfileMenu,
    userMenu, userHomepageMenu, userServiceMenu
));
```

## 2. 前端路由配置

### 2.1 主要路由文件

- `vue-vben-admin/apps/web-antd/src/router/routes/modules/super.ts` - Super角色专门路由
- `vue-vben-admin/apps/web-antd/src/router/routes/modules/dashboard.ts` - 仪表板路由（Super权限）
- `vue-vben-admin/apps/web-antd/src/router/routes/modules/vben.ts` - Vben管理路由（Super权限）
- `vue-vben-admin/apps/web-antd/src/router/routes/modules/demos.ts` - 演示路由（Super权限）

### 2.2 Super角色路由结构

```typescript
const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:shield',
      order: -10,
      title: '超级管理员',
      authority: ['super'],
    },
    name: 'SuperAdmin',
    path: '/super',
    redirect: '/super/dashboard',
    children: [
      {
        name: 'SuperDashboard',
        path: '/super/dashboard',
        component: () => import('#/views/DroneFleetDashboard/DroneDashboardWrapper.vue'),
        meta: {
          icon: 'lucide:layout-dashboard',
          title: '超级管理员仪表板',
          order: 1,
          authority: ['super'],
        },
      },
      // ... 其他子路由
    ],
  },
];
```

### 2.3 路由权限配置

所有super角色的路由都包含 `authority: ['super']` 配置，确保只有super角色可以访问。

## 3. 权限码类型定义

### 3.1 权限码枚举

在 `vue-vben-admin/apps/web-antd/src/types/super.ts` 中定义了：

```typescript
export enum SuperPermissionCode {
  AC_100100 = 'AC_100100', // Super系统管理权限
  AC_100110 = 'AC_100110', // Super用户角色管理权限
  AC_100120 = 'AC_100120', // Super无人机地理围栏管理权限
  AC_100130 = 'AC_100130', // Super任务日志管理权限
  AC_100140 = 'AC_100140', // Super紧急控制权限
  AC_100150 = 'AC_100150', // Super数据分析权限
  AC_100160 = 'AC_100160', // Super备份恢复权限
  AC_100010 = 'AC_100010', // 管理员权限码1（Super也拥有）
}
```

### 3.2 操作权限枚举

```typescript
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
```

## 4. 权限检查工具

### 4.1 权限检查器类

在 `vue-vben-admin/apps/web-antd/src/utils/superPermission.ts` 中提供了完整的权限检查功能：

```typescript
export class SuperPermissionChecker {
  hasOperation(operationCode: SuperOperationCode): boolean
  hasPermissionCode(permissionCode: SuperPermissionCode): boolean
  hasAnyOperation(operationCodes: SuperOperationCode[]): boolean
  hasAllOperations(operationCodes: SuperOperationCode[]): boolean
  isSuperRole(): boolean
  getAllOperations(): string[]
  getAllPermissionCodes(): string[]
}
```

### 4.2 组合式函数

```typescript
export function useSuperPermission() {
  return {
    hasOperation,
    hasPermissionCode,
    hasAnyOperation,
    hasAllOperations,
    isSuperRole,
    getAllOperations,
    getAllPermissionCodes,
  };
}
```

### 4.3 权限检查指令

```typescript
export const superPermissionDirective = {
  mounted(el: HTMLElement, binding: any),
  updated(el: HTMLElement, binding: any)
};
```

## 5. API接口配置

### 5.1 API接口文件

在 `vue-vben-admin/apps/web-antd/src/api/super.ts` 中定义了完整的API接口：

- `systemApi` - 系统管理API
- `userApi` - 用户管理API
- `roleApi` - 角色管理API
- `logApi` - 系统日志API
- `backupApi` - 备份恢复API
- `analyticsApi` - 数据分析API
- `emergencyApi` - 紧急控制API
- `monitorApi` - 系统监控API

### 5.2 API权限映射

每个API接口都对应特定的操作权限，确保权限控制的一致性。

## 6. 权限映射关系

### 6.1 权限码到操作权限的映射

```typescript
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
  // ... 其他映射
};
```

### 6.2 菜单权限配置

```typescript
export const SUPER_MENU_PERMISSIONS = {
  SUPER_DASHBOARD: [SuperOperationCode.SYSTEM_MONITOR],
  SYSTEM_MANAGEMENT: [
    SuperOperationCode.SYSTEM_MANAGE,
    SuperOperationCode.SYSTEM_CONFIG,
    SuperOperationCode.SYSTEM_MONITOR,
  ],
  // ... 其他菜单权限
};
```

## 7. 使用示例

### 7.1 在Vue组件中使用权限检查

```vue
<template>
  <div>
    <!-- 使用权限指令 -->
    <button v-super-permission="SuperOperationCode.USER_CREATE">
      创建用户
    </button>
    
    <!-- 使用权限检查 -->
    <div v-if="hasPermission(SuperOperationCode.SYSTEM_MANAGE)">
      系统管理内容
    </div>
  </div>
</template>

<script setup lang="ts">
import { useSuperPermission } from '#/utils/superPermission';
import { SuperOperationCode } from '#/types/super';

const { hasOperation } = useSuperPermission();

const hasPermission = (operationCode: SuperOperationCode) => {
  return hasOperation(operationCode);
};
</script>
```

### 7.2 在API调用中使用权限检查

```typescript
import { requireSuperPermission } from '#/utils/superPermission';
import { SuperOperationCode } from '#/types/super';

class UserService {
  @requireSuperPermission(SuperOperationCode.USER_CREATE)
  async createUser(userData: any) {
    // 创建用户的逻辑
  }
}
```

## 8. 安全考虑

### 8.1 前端权限检查

- 所有super角色路由都包含 `authority: ['super']` 配置
- 使用权限检查工具确保操作权限
- 提供权限指令用于UI元素的显示控制

### 8.2 后端权限验证

- 使用Spring Security进行权限验证
- 所有API接口都有相应的权限检查
- 权限码与操作权限的映射关系清晰

### 8.3 权限继承

- Super角色拥有所有权限，包括admin和user的权限
- 权限码设计合理，避免权限冲突
- 支持细粒度的权限控制

## 9. 总结

Super角色的配置是完整和安全的，包括：

1. **完整的权限码体系** - 7个专门的super权限码
2. **详细的操作权限定义** - 40+个操作权限
3. **完整的路由配置** - 专门的super路由文件
4. **全面的API接口** - 8个主要功能模块的API
5. **实用的权限检查工具** - 多种权限检查方式
6. **清晰的权限映射关系** - 权限码到操作权限的映射
7. **安全的权限验证机制** - 前后端双重验证

这个配置确保了super角色能够完整地管理系统，同时保持了良好的安全性和可维护性。

