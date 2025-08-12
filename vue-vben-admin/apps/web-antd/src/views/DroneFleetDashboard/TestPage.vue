<template>
  <div class="test-page">
    <h1>无人机机队仪表板测试页面</h1>
    <p>如果您看到这个页面，说明路由集成成功！</p>
    <button @click="goToDashboard" class="test-button">
      进入仪表板
    </button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const goToDashboard = () => {
  // 这里可以导航到实际的仪表板组件
  console.log('导航到仪表板')
}
</script>

<style scoped>
.test-page {
  padding: 2rem;
  text-align: center;
  background-color: hsl(var(--background));
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.test-button {
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background-color: hsl(var(--primary));
  color: hsl(var(--primary-foreground));
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 1rem;
}

.test-button:hover {
  background-color: hsl(var(--primary-hover));
}
</style>




