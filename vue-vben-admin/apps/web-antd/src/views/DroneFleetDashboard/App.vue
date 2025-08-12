<template>
  <!-- 主应用容器 -->
  <div class="min-h-screen bg-background text-foreground">
    <!-- 路由视图 -->
    <router-view />
    <!-- Toast通知组件 -->
    <Toaster />
  </div>
</template>

<script setup lang="ts">
// 导入主要组件
import Toaster from './components/ui/Toaster.vue'
</script> 