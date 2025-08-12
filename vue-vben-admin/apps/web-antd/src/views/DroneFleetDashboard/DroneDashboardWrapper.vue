<template>
  <div class="drone-dashboard-container">
    <!-- 无人机机队仪表板包装组件 -->
    <!-- 这里可以添加主系统的导航栏、侧边栏等组件 -->
    <Dashboard />
    <!-- Toast通知组件 -->
    <Toaster />
  </div>
</template>

<script setup lang="ts">
import Dashboard from './components/Dashboard.vue'
import Toaster from './components/ui/Toaster.vue'
// 导入 DroneFleetDashboard 的样式
import './style.css'
</script>

<style scoped>
.drone-dashboard-container {
  width: 100%;
  min-height: 100vh;
  background-color: hsl(var(--background));
  /* 确保组件在主系统布局中正确显示 */
  display: flex;
  flex-direction: column;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .drone-dashboard-container {
    padding: 0;
  }
}
</style>
