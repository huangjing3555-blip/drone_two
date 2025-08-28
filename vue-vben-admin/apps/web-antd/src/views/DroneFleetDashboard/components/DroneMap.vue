<template>
  <div class="drone-map-container">
    <div ref="mapContainer" class="map-chart"></div>
    
    
    <!-- 缩放控制按钮 -->
    <div class="zoom-controls">
      <button @click="zoomIn" class="zoom-btn" title="放大">
        <span>+</span>
      </button>
      <button @click="zoomOut" class="zoom-btn" title="缩小">
        <span>−</span>
      </button>
      <button @click="resetZoom" class="zoom-btn" title="重置视图">
        <span>⌂</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import * as echarts from 'echarts';
import { storeToRefs } from 'pinia';
import { useDroneStore } from '../stores/drone';
import type { Drone } from '../types/index';
import guangdongJson from '@/assets/map/guangdong.json';


// 响应式数据
const mapContainer = ref<HTMLElement>();
const chartInstance = ref<echarts.ECharts>();
const showRoutes = ref(true);
const showPlanes = ref(true);

// 使用store
const droneStore = useDroneStore();
const { drones } = storeToRefs(droneStore);

// 广东省主要城市坐标
const geoCoordMap = {
  广州: [113.5107, 23.2196],
  深圳: [114.5435, 22.5439],
  珠海: [113.7305, 22.1155],
  汕头: [117.1692, 23.3405],
  佛山: [112.8955, 23.1097],
  韶关: [113.7964, 24.7028],
  湛江: [110.3594, 21.2707],
  肇庆: [112.1265, 23.5822],
  江门: [112.6318, 22.1484],
  茂名: [110.9254, 21.6633],
  惠州: [114.6204, 23.1647],
  梅州: [116.1222, 24.2884],
  汕尾: [115.3753, 22.7862],
  河源: [114.917, 23.9722],
  阳江: [111.9822, 21.8579],
  清远: [112.9175, 24.3292],
  东莞: [113.8953, 22.901],
  中山: [113.4229, 22.478],
  潮州: [116.6221, 23.6617],
  揭阳: [116.3728, 23.5498],
  云浮: [112.0444, 22.9151]
};

// 飞机路径SVG - 飞机图标
const planePath = 'path://M8 2L2 6l6 4 6-4-6-4zM2 14l6 4 6-4M2 10l6 4 6-4';


// 计算无人机航线数据 - 使用稳定的航线，避免随机变化
const droneRoutes = computed(() => {
  const routes: any[] = [];
  const onlineDrones = drones.value.filter(drone => drone.status === '在线' || drone.status === '运输中');
  
  if (onlineDrones.length === 0) return routes;
  
  // 预定义的航线组合，确保稳定性
  const predefinedRoutes = [
    { from: '广州', to: '深圳' },
    { from: '深圳', to: '珠海' },
    { from: '珠海', to: '中山' },
    { from: '中山', to: '东莞' },
    { from: '东莞', to: '惠州' },
    { from: '惠州', to: '汕头' },
    { from: '汕头', to: '潮州' },
    { from: '潮州', to: '揭阳' },
    { from: '揭阳', to: '汕尾' },
    { from: '汕尾', to: '河源' }
  ];
  
  // 为每个无人机创建稳定的航线
  onlineDrones.forEach((drone, index) => {
    const routeIndex = index % predefinedRoutes.length;
    const route = predefinedRoutes[routeIndex];
    
    const startCoord = geoCoordMap[route.from as keyof typeof geoCoordMap];
    const endCoord = geoCoordMap[route.to as keyof typeof geoCoordMap];
    
    if (startCoord && endCoord) {
      routes.push({
        droneId: drone.id,
        droneName: drone.id,
        fromName: route.from,
        toName: route.to,
        coords: [startCoord, endCoord],
        status: drone.status,
        battery: drone.battery
      });
    }
  });
  
  return routes;
});

// 初始化地图
const initMap = () => {
  if (!mapContainer.value) return;
  
  // 注册广东省地图
  echarts.registerMap('guangdong', guangdongJson as any);
  
  // 创建ECharts实例
  chartInstance.value = echarts.init(mapContainer.value);
  
  // 设置地图选项
  updateMap();
  
  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    chartInstance.value?.resize();
  });
};

// 更新地图
const updateMap = (preserveZoom = false) => {
  if (!chartInstance.value) return;
  
  // 如果保留缩放状态，获取当前的缩放和中心位置
  let currentZoom = 1.2;
  let currentCenter = [114.5, 23.5];
  
  if (preserveZoom) {
    const currentOption = chartInstance.value.getOption();
    if (currentOption.geo && currentOption.geo[0]) {
      currentZoom = currentOption.geo[0].zoom || 1.2;
      currentCenter = currentOption.geo[0].center || [114.5, 23.5];
    }
  }
  
  const series: any[] = [];
  const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
  
  if (showRoutes.value && droneRoutes.value.length > 0) {
    // 添加航线
    droneRoutes.value.forEach((route, index) => {
      const color = colors[index % colors.length];
      
      // 航线效果 - 优化动画参数
      series.push({
        name: `${route.droneName} 航线`,
        type: 'lines',
        coordinateSystem: 'geo',
        zlevel: 1,
        effect: {
          show: showPlanes.value,
          period: 8,        // 增加周期，让动画更慢更平滑
          trailLength: 0.8, // 增加尾迹长度
          color: color,
          symbolSize: 3
        },
        lineStyle: {
          normal: {
            color: color,
            width: 0,
            curveness: 0.2
          }
        },
        data: [{
          fromName: route.fromName,
          toName: route.toName,
          coords: route.coords,
          value: route.battery
        }]
      });
      
      // 飞机动画 - 优化动画参数
      if (showPlanes.value) {
        series.push({
          name: `${route.droneName} 飞机`,
          type: 'lines',
          coordinateSystem: 'geo',
          zlevel: 2,
          symbol: ['none', 'arrow'],
          symbolSize: 10,
          effect: {
            show: true,
            period: 8,        // 增加周期，让动画更慢更平滑
            trailLength: 0,  // 飞机不需要尾迹
            symbol: planePath,
            symbolSize: 15
          },
          lineStyle: {
            normal: {
              color: color,
              width: 1,
              opacity: 0.6,
              curveness: 0.2
            }
          },
          data: [{
            fromName: route.fromName,
            toName: route.toName,
            coords: route.coords,
            value: route.battery
          }]
        });
      }
      
      // 起点和终点标记
      series.push({
        name: `${route.droneName} 标记`,
        type: 'effectScatter',
        coordinateSystem: 'geo',
        zlevel: 3,
        rippleEffect: {
          brushType: 'stroke'
        },
        label: {
          normal: {
            show: true,
            position: 'right',
            formatter: '{b}'
          }
        },
        symbolSize: (val: any) => {
          return val[2] / 10;
        },
        itemStyle: {
          normal: {
            color: color
          },
          emphasis: {
            areaColor: '#2B91B7'
          }
        },
        data: [
          {
            name: route.fromName,
            value: route.coords[0].concat([route.battery])
          },
          {
            name: route.toName,
            value: route.coords[1].concat([route.battery])
          }
        ]
      });
    });
  }
  
  // 添加无人机当前位置标记 - 使用航线起点作为稳定位置
  const dronePositions = drones.value
    .filter(drone => drone.status === '在线' || drone.status === '运输中')
    .map((drone, index) => {
      // 使用航线起点作为无人机位置，保持稳定性
      const route = droneRoutes.value[index];
      if (route) {
        const startCoord = route.coords[0];
        return {
          name: drone.id,
          value: [startCoord[0], startCoord[1], drone.battery],
          status: drone.status,
          battery: drone.battery
        };
      }
      // 如果没有对应航线，使用默认位置
      return {
        name: drone.id,
        value: [113.5, 23.5, drone.battery],
        status: drone.status,
        battery: drone.battery
      };
    });
  
  if (dronePositions.length > 0) {
    series.push({
      name: '无人机位置',
      type: 'scatter',
      coordinateSystem: 'geo',
      zlevel: 4,
      symbol: 'path://M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z',
      symbolSize: 20,
      label: {
        normal: {
          show: false,
          position: 'top',
          formatter: (params: any) => {
  return `${params.data.name}\n电量: ${params.data.battery}%`;
}
        }
      },
              itemStyle: {
          normal: {
            color: (params: any) => {
              const drone = dronePositions[params.dataIndex];
              return getStatusColor(drone?.status || '离线');
            }
          }
        },
      data: dronePositions
    });
  }
  
  const option = {
    // 启用动画
    animation: true,
    animationDuration: 1000,
    animationEasing: 'cubicOut',
    animationDelay: (idx: number) => idx * 100,
    
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        if (params.seriesType === 'effectScatter') {
          return `城市: ${params.data.name}<br/>电量: ${params.data.value[2]}%`;
        } else if (params.seriesType === 'lines') {
          return `${params.data.fromName} → ${params.data.toName}<br/>电量: ${params.data.value}%`;
        } else if (params.seriesType === 'scatter') {
          return `无人机: ${params.data.name}<br/>状态: ${params.data.status}<br/>电量: ${params.data.battery}%`;
        }
        return params.name;
      }
    },
    geo: {
      map: 'guangdong',
      label: {
        emphasis: {
          show: true,
          color: '#fff'
        }
      },
      roam: true,
      zoom: currentZoom,
      center: currentCenter,
      itemStyle: {
        normal: {
          areaColor: 'rgba(43, 196, 243, 0.42)',
          borderColor: 'rgba(43, 196, 243, 1)',
          borderWidth: 1
        },
        emphasis: {
          areaColor: '#2B91B7'
        }
      }
    },
    series: series
  };
  
  // 根据是否保留缩放状态决定是否完全重置
  chartInstance.value.setOption(option, !preserveZoom);
};

// 移除随机位置生成，使用稳定的航线位置

// 获取状态颜色
const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    '在线': '#52c41a',
    '运输中': '#1890ff',
    '警告': '#faad14',
    '离线': '#d9d9d9'
  };
  return colors[status] || '#d9d9d9';
};

// 移除自动刷新功能，使用ECharts内置动画

// 缩放控制函数
const zoomIn = () => {
  if (!chartInstance.value) return;
  const option = chartInstance.value.getOption();
  if (option.geo && option.geo[0]) {
    const currentZoom = option.geo[0].zoom || 1.2;
    const newZoom = Math.min(currentZoom * 1.5, 5); // 最大放大5倍
    option.geo[0].zoom = newZoom;
    chartInstance.value.setOption(option);
  }
};

const zoomOut = () => {
  if (!chartInstance.value) return;
  const option = chartInstance.value.getOption();
  if (option.geo && option.geo[0]) {
    const currentZoom = option.geo[0].zoom || 1.2;
    const newZoom = Math.max(currentZoom / 1.5, 0.5); // 最小缩小到0.5倍
    option.geo[0].zoom = newZoom;
    chartInstance.value.setOption(option);
  }
};

const resetZoom = () => {
  if (!chartInstance.value) return;
  const option = chartInstance.value.getOption();
  if (option.geo && option.geo[0]) {
    option.geo[0].zoom = 1.2;
    option.geo[0].center = [114.5, 23.5];
    chartInstance.value.setOption(option);
  }
};

// 监听无人机数据变化 - 只在数据真正变化时更新
watch(drones, () => {
  // 只在无人机状态或电量变化时更新，避免频繁刷新
  updateMap(true); // 保留缩放状态
}, { deep: true });

// 组件挂载
onMounted(() => {
  // 延迟初始化，确保DOM已渲染
  setTimeout(() => {
    initMap();
  }, 100);
});

// 组件卸载
onUnmounted(() => {
  if (chartInstance.value) {
    chartInstance.value.dispose();
  }
});
</script>

<style scoped>
.drone-map-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 600px;
}

.map-chart {
  width: 100%;
  height: 100%;
  min-height: 600px;
}

.map-controls {
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(255, 255, 255, 0.9);
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.control-group {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  gap: 8px;
}

.control-group:last-child {
  margin-bottom: 0;
}

.control-group label {
  font-size: 14px;
  color: #333;
  white-space: nowrap;
}

.control-group input[type="checkbox"] {
  margin: 0;
}

.zoom-controls {
  position: absolute;
  top: 20px;
  left: 20px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  z-index: 1000;
}

.zoom-btn {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: bold;
  color: #333;
  transition: all 0.2s ease;
}

.zoom-btn:hover {
  background: rgba(255, 255, 255, 1);
  border-color: #1890ff;
  color: #1890ff;
}

.zoom-btn:active {
  transform: scale(0.95);
}
</style>
