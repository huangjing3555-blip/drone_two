<template>
  <el-scrollbar class="warning-center">
    <div class="grid-container">

      <!-- 告警栏 -->
      <el-card shadow="hover" class="card alarm-bar">
        <template #header>
          <el-icon><Warning /></el-icon>
          <span>告警栏</span>
        </template>
        <div v-for="(msg, idx) in latestWarnings" :key="idx" class="alarm-msg">
          <el-tag type="danger">{{ msg.level }}</el-tag>
          <span class="msg-text">{{ msg.message }}</span>
        </div>
      </el-card>

      <!-- 统计卡片 -->
      <el-card v-for="card in statCards" :key="card.label" shadow="hover" class="card stat-card">
        <div class="stat-title">{{ card.label }}</div>
        <div class="stat-value">{{ card.value }}</div>
      </el-card>

      <!-- 饼图 -->
      <el-card shadow="hover" class="card chart-card">
        <template #header>告警类型分布</template>
        <v-chart :option="warningTypeChart" autoresize />
      </el-card>

      <!-- 折线图 -->
      <el-card shadow="hover" class="card chart-card">
        <template #header>告警趋势</template>
        <v-chart :option="warningTrendChart" autoresize />
      </el-card>

      <!-- 地图 -->
      <el-card shadow="hover" class="card map-card">
        <template #header>告警位置</template>
        <div class="map-placeholder">地图模块占位（待接入百度地图）</div>
      </el-card>

      <!-- 表格 -->
      <el-card shadow="hover" class="card table-card">
        <template #header>告警记录</template>
        <el-table :data="warningList" stripe>
          <el-table-column prop="time" label="时间" width="160" />
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="level" label="等级" width="80" />
          <el-table-column prop="droneId" label="无人机ID" width="120" />
          <el-table-column prop="status" label="状态" width="100" />
        </el-table>
      </el-card>

    </div>
  </el-scrollbar>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Warning } from '@element-plus/icons-vue'
import VChart from 'vue-echarts'

const statCards = [
  { label: '今日告警数', value: 12 },
  { label: '未处理告警', value: 7 },
  { label: '严重等级', value: 2 },
  { label: '总告警数', value: 200 }
]

const latestWarnings = [
  { level: '紧急', message: '无人机 drone-12 飞行偏航' },
  { level: '严重', message: '无人机 drone-08 电量不足' },
  { level: '一般', message: '无人机 drone-05 GPS 异常' }
]

const warningList = ref([
  { time: '2025-08-03 13:00', type: '飞行偏航', level: '紧急', droneId: 'drone-12', status: '未处理' },
  { time: '2025-08-03 12:45', type: '低电量', level: '严重', droneId: 'drone-08', status: '未处理' },
  { time: '2025-08-03 12:30', type: 'GPS异常', level: '一般', droneId: 'drone-05', status: '已处理' },
  { time: '2025-08-03 12:00', type: '断联', level: '严重', droneId: 'drone-03', status: '未处理' },
])

const warningTypeChart = {
  tooltip: { trigger: 'item' },
  legend: { top: '5%' },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      label: { show: false },
      data: [
        { value: 10, name: '低电量' },
        { value: 6, name: 'GPS异常' },
        { value: 4, name: '飞行偏航' },
        { value: 2, name: '断联' }
      ]
    }
  ]
}

const warningTrendChart = {
  xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五'] },
  yAxis: { type: 'value' },
  series: [
    {
      data: [2, 3, 1, 4, 6],
      type: 'line',
      areaStyle: {},
      smooth: true
    }
  ]
}
</script>

<style scoped>
.warning-center {
  padding: 20px;
}
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

/* 通用卡片样式 */
.card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
}

/* 统计卡片样式 */
.stat-card .stat-title {
  color: #909399;
  font-size: 14px;
}
.stat-card .stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-top: 10px;
}

/* 告警栏 */
.alarm-bar .alarm-msg {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}
.alarm-bar .msg-text {
  margin-left: 10px;
  color: #606266;
}

/* 图表模块样式 */
.chart-card {
  height: 300px;
}

/* 地图占位 */
.map-placeholder {
  height: 280px;
  background: #f5f7fa;
  color: #909399;
  display: flex;
  justify-content: center;
  align-items: center;
  font-style: italic;
}

/* 表格模块 */
.table-card ::v-deep(.el-table) {
  font-size: 14px;
}
</style>
