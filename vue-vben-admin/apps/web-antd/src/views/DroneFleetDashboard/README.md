# 无人机机队仪表板 (DroneFleetDashboard)

## 概述

这是一个独立的无人机机队管理仪表板模块，已集成到主系统中。

## 文件结构

```
DroneFleetDashboard/
├── components/           # 仪表板组件
│   ├── Dashboard.vue     # 主仪表板组件
│   ├── TaskManagement.vue # 任务管理组件
│   ├── StatusBadge.vue   # 状态徽章组件
│   ├── ImageStatusBadge.vue # 图片状态徽章组件
│   ├── AISummary.vue     # AI摘要组件
│   ├── BarChart.vue      # 图表组件
│   └── ui/               # UI组件库
├── store/                # Pinia状态管理
│   ├── drone.ts          # 无人机状态管理
│   └── toast.ts          # 通知状态管理
├── types/                # TypeScript类型定义
├── router/               # 路由配置
├── lib/                  # 工具库
├── App.vue               # 独立应用入口
├── main.ts               # 独立应用主文件
├── style.css             # 样式文件
├── DroneDashboardWrapper.vue # 主系统集成包装组件
├── TestPage.vue          # 测试页面
└── README.md             # 说明文档
```

## 使用方法

### 1. 在主系统中访问

访问路径：`/drone-fleet-dashboard`

### 2. 独立运行

```bash
cd vue-vben-admin/apps/web-antd/src/views/DroneFleetDashboard
# 使用独立的 main.ts 运行
```

### 3. 集成到主系统

使用 `DroneDashboardWrapper.vue` 作为包装组件，它已经配置好路由集成。

## 路由配置

路由模块文件：`src/router/routes/modules/droneFleetDashboard.ts`

```typescript
{
  path: '/drone-fleet-dashboard',
  name: 'droneFleetDashboard',
  component: () => import('#/views/DroneFleetDashboard/DroneDashboardWrapper.vue'),
  meta: {
    title: '无人机机队仪表板',
    icon: 'mdi:drone',
    order: 13
  }
}
```

## 样式配置

- 使用 Tailwind CSS 进行样式管理
- 支持亮色和暗色主题
- 包含完整的 CSS 变量定义
- 已集成 @tailwindcss/forms 插件

## 状态管理

使用 Pinia 进行状态管理：
- `drone.ts` - 无人机状态管理
- `toast.ts` - 通知状态管理

## 组件说明

### Dashboard.vue
主仪表板组件，包含：
- 统计卡片
- 事件日志
- 无人机状态表格
- 图表展示

### TaskManagement.vue
任务管理组件，包含：
- 任务列表
- 任务创建/编辑
- 任务状态管理

### UI组件
位于 `components/ui/` 目录下的可复用UI组件。

## 开发说明

1. 所有组件都使用 Vue 3 Composition API
2. 使用 TypeScript 进行类型检查
3. 样式使用 Tailwind CSS 工具类
4. 状态管理使用 Pinia
5. 路由使用 Vue Router 4

## 注意事项

- 确保主系统已正确配置 Tailwind CSS
- 检查所有依赖是否正确安装
- 确保路由模块已正确导入到主路由系统




