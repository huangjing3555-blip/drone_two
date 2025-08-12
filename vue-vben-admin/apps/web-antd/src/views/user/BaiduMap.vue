<template>
  <div class="baidu-map-container">
    <div id="baidu-map" class="map-wrapper"></div>
    <div v-if="loading" class="map-loading">
      <div class="loading-spinner"></div>
      <p>地图加载中...</p>
    </div>
    <div v-if="error" class="map-error">
      <div class="error-icon">!</div>
      <p>{{ error }}</p>
      <button @click="loadBaiduMapAPI">重试</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';

interface Props {
  orderData?: {
    orderId: string;
    from: string;
    to: string;
    fromCoords?: [number, number];
    toCoords?: [number, number];
    path?: [number, number][];
    droneCoords?: [number, number];
    pilotName?: string;
  } | null;
  height?: string;
}

const props = withDefaults(defineProps<Props>(), {
  height: '300px',
});

const loading = ref(true);
const error = ref('');
let map: any = null;
let markers: any[] = [];
let polyline: any = null;

// 百度地图API密钥 - 使用正确的密钥
const BAIDU_MAP_AK = 'PmtVSHO54O3gJgO3Z9J1VnYP07uHE3TE';

// 向窗口对象添加BMap接口以避免TypeScript错误
declare global {
  interface Window {
    BMap: any;
    initBaiduMap: () => void;
  }
}

// 加载百度地图API
const loadBaiduMapAPI = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if ((window as any).BMap) {
      resolve();
      return;
    }

    if (document.querySelector('script[src*="api.map.baidu.com"]')) {
      console.log('百度地图API已加载，跳过加载过程');
      resolve();
      return;
    }

    (window as any).initBaiduMap = () => {
      console.log('百度地图API加载完成');
      resolve();
    };

    const script = document.createElement('script');
    script.src = `https://api.map.baidu.com/api?v=3.0&ak=${BAIDU_MAP_AK}&callback=initBaiduMap`;
    script.onerror = (e) => {
      console.error('百度地图API加载失败', e);
      error.value = '百度地图API加载失败';
      loading.value = false;
      reject(new Error('百度地图API加载失败'));
    };

    document.head.appendChild(script);
    console.log('百度地图API脚本已添加到DOM');
  });
};

// 初始化百度地图
const initMap = async () => {
  try {
    loading.value = true;
    error.value = '';

    await loadBaiduMapAPI();

    if (!(window as any).BMap) {
      throw new Error('BMap API 未加载');
    }

    const container = document.getElementById('baidu-map');
    if (!container) {
      throw new Error('地图容器不存在');
    }

    console.log(
      '初始化地图, 容器尺寸:',
      container.offsetWidth,
      container.offsetHeight,
    );

    const BMap = (window as any).BMap;
    const center = new BMap.Point(116.404, 39.915);

    map = new BMap.Map('baidu-map');
    map.centerAndZoom(center, 12);
    map.enableScrollWheelZoom(true);

    map.addControl(new BMap.NavigationControl());
    map.addControl(new BMap.ScaleControl());

    loading.value = false;
    console.log('地图初始化完成');

    updateMap();
  } catch (err) {
    console.error('百度地图初始化失败:', err);
    error.value = `地图初始化失败: ${err instanceof Error ? err.message : '未知错误'}`;
    loading.value = false;
  }
};

// 清除地图标记
const clearMap = () => {
  if (!map) return;

  markers.forEach((marker) => {
    map.removeOverlay(marker);
  });
  markers = [];

  if (polyline) {
    map.removeOverlay(polyline);
    polyline = null;
  }
};

// 更新地图显示
const updateMap = async () => {
  if (!map) return;

  clearMap();

  if (!props.orderData) {
    const center = new (window as any).BMap.Point(116.404, 39.915);
    map.centerAndZoom(center, 12);
    return;
  }

  const { fromCoords, toCoords, path, droneCoords, from, to } = props.orderData;

  let startPoint: any = null;
  let endPoint: any = null;
  let dronePoint: any = null;

  if (fromCoords && toCoords) {
    // 添加起点标记
    startPoint = new (window as any).BMap.Point(fromCoords[0], fromCoords[1]);
    const startMarker = new (window as any).BMap.Marker(startPoint);
    // 添加起点标签
    try {
      const Size = (window as any).BMap.Size;
      const Label = (window as any).BMap.Label;
      const startLabel = new Label(`起点：${from || ''}`, {
        position: startPoint,
        offset: new Size(12, -8),
      });
      startLabel.setStyle({
        border: 'none',
        background: 'transparent',
        color: '#52c41a',
        fontWeight: '600',
      });
      startMarker.setLabel(startLabel);
    } catch {}
    map.addOverlay(startMarker);
    markers.push(startMarker);

    // 添加终点标记
    endPoint = new (window as any).BMap.Point(toCoords[0], toCoords[1]);
    const endMarker = new (window as any).BMap.Marker(endPoint);
    // 添加终点标签
    try {
      const Size = (window as any).BMap.Size;
      const Label = (window as any).BMap.Label;
      const endLabel = new Label(`终点：${to || ''}`, {
        position: endPoint,
        offset: new Size(12, -8),
      });
      endLabel.setStyle({
        border: 'none',
        background: 'transparent',
        color: '#f5222d',
        fontWeight: '600',
      });
      endMarker.setLabel(endLabel);
    } catch {}
    map.addOverlay(endMarker);
    markers.push(endMarker);

    // 绘制路径
    if (path && path.length > 0) {
      const points = path.map(
        (coord) => new (window as any).BMap.Point(coord[0], coord[1]),
      );
      polyline = new (window as any).BMap.Polyline(points, {
        strokeColor: '#1890ff',
        strokeWeight: 3,
        strokeOpacity: 0.8,
      });
      map.addOverlay(polyline);
    } else {
      const points = [startPoint, endPoint];
      polyline = new (window as any).BMap.Polyline(points, {
        strokeColor: '#1890ff',
        strokeWeight: 3,
        strokeOpacity: 0.8,
      });
      map.addOverlay(polyline);
    }

    // 添加无人机标记
    if (droneCoords) {
      dronePoint = new (window as any).BMap.Point(
        droneCoords[0],
        droneCoords[1],
      );
      const droneMarker = new (window as any).BMap.Marker(dronePoint);
      // 添加无人机标签
      try {
        const Size = (window as any).BMap.Size;
        const Label = (window as any).BMap.Label;
        const droneLabel = new Label('无人机', {
          position: dronePoint,
          offset: new Size(12, -8),
        });
        droneLabel.setStyle({
          border: 'none',
          background: 'transparent',
          color: '#1890ff',
          fontWeight: '600',
        });
        droneMarker.setLabel(droneLabel);
      } catch {}
      map.addOverlay(droneMarker);
      markers.push(droneMarker);
    }

    // 视野自适应：优先使用路径点，其次使用标记点
    try {
      const pointsForViewport: any[] = [];
      if (polyline && (polyline as any).getPath) {
        const segments = (polyline as any).getPath();
        if (Array.isArray(segments) && segments.length) {
          pointsForViewport.push(...segments);
        }
      }
      if (startPoint) pointsForViewport.push(startPoint);
      if (endPoint) pointsForViewport.push(endPoint);
      if (dronePoint) pointsForViewport.push(dronePoint);
      if (pointsForViewport.length > 0) {
        map.setViewport(pointsForViewport);
      } else {
        map.setViewport(markers.map((marker) => marker.getPosition()));
      }
    } catch {
      map.setViewport(markers.map((marker) => marker.getPosition()));
    }
  }
};

// 监听订单数据变化
watch(() => props.orderData, updateMap, { deep: true });

// 组件挂载时初始化地图
onMounted(async () => {
  await nextTick();
  await initMap();
});

// 组件卸载时清理
onUnmounted(() => {
  if (map) {
    map.destroy();
  }
});
</script>

<style scoped>
.baidu-map-container {
  position: relative;
  width: 100%;
  height: v-bind(height);
  border-radius: 8px;
  overflow: hidden;
}

.map-wrapper {
  width: 100%;
  height: 100%;
  background-color: #f5f5f5;
}

.map-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.9);
  z-index: 10;
}

.map-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.9);
  z-index: 10;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

.error-icon {
  width: 50px;
  height: 50px;
  line-height: 50px;
  text-align: center;
  font-size: 30px;
  font-weight: bold;
  color: white;
  background-color: #ff4d4f;
  border-radius: 50%;
  margin-bottom: 16px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.map-loading p,
.map-error p {
  color: #666;
  font-size: 14px;
  margin-bottom: 16px;
}

.map-error button {
  padding: 8px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.map-error button:hover {
  background-color: #40a9ff;
}
</style>
