# DroneMap 组件使用说明

## 功能特性

DroneMap 组件实现了您要求的动态飞机图标沿着航线飞行的效果，主要特性包括：

1. **动态飞机动画** - 飞机图标沿着航线动态移动
2. **航线显示** - 显示起点到终点的航线
3. **实时数据更新** - 支持自动刷新无人机位置和状态
4. **交互控制** - 提供开关控制航线显示、飞机动画和自动刷新
5. **状态颜色区分** - 不同状态的无人机使用不同颜色显示
6. **广东省地图** - 专注于广东省内的无人机航线显示
7. **地图背景** - 显示广东省地图轮廓作为背景
8. **飞机图标** - 使用清晰的飞机SVG图标

## 使用方法

### 基本使用

```vue
<template>
  <div class="map-container">
    <DroneMap />
  </div>
</template>

<script setup lang="ts">
import DroneMap from './DroneMap.vue';
</script>
```

### 测试页面

可以使用 `DroneMapTest.vue` 来测试组件功能：

```vue
<template>
  <DroneMapTest />
</template>

<script setup lang="ts">
import DroneMapTest from './DroneMapTest.vue';
</script>
```

## 控制面板

组件右上角提供了控制面板，包含以下选项：

- **航线显示** - 控制是否显示航线
- **飞机动画** - 控制是否显示动态飞机图标
- **自动刷新** - 控制是否自动刷新数据（每1秒）

## 数据源

组件使用 Pinia store 中的无人机数据：

```typescript
// 从 store 获取无人机数据
const droneStore = useDroneStore();
const { drones } = storeToRefs(droneStore);
```

## 航线生成

组件会为每个在线或运输中的无人机生成航线：

1. 从广东省主要城市中随机选择起点和终点
2. 创建从起点到终点的航线
3. 飞机图标沿着航线动态移动

## 状态颜色

- 🟢 **在线** - 绿色 (#52c41a)
- 🔵 **运输中** - 蓝色 (#1890ff)  
- 🟡 **警告** - 黄色 (#faad14)
- ⚫ **离线** - 灰色 (#d9d9d9)

## 技术实现

- 使用 ECharts 图表库和 geo 坐标系
- 采用广东省地图背景和动态航线显示
- 通过 ECharts 内置动画效果实现飞机飞行
- 响应式设计，支持窗口大小变化
- 地图范围：广东省（经度：109.5-118.5，纬度：21.5-25.5）
- 飞机图标：使用自定义SVG路径的飞机图标

## 注意事项

1. 组件依赖 ECharts 5.x 版本
2. 需要确保 Pinia store 中有无人机数据
3. 飞机位置使用随机生成，实际项目中应使用真实的GPS坐标
4. 组件会自动处理窗口大小变化和组件生命周期
