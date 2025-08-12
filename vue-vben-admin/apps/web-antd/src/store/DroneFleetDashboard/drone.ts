import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Drone, EventLog, AlertTrend, AssignedTask } from '#/types/DroneFleetDashboard'

// 无人机状态管理store
export const useDroneStore = defineStore('drone', () => {
  // 状态数据
  const drones = ref<Drone[]>([
    { id: "DF-7X1", battery: 85, status: "在线", pilot: "Alex Ray", responsive: true, mission: "TASK-001", imgStatus: "成功", location: { top: '30%', left: '40%' }, lastUpdate: "3分钟前" },
    { id: "DF-6Y2", battery: 18, status: "警告", pilot: "Sonia Rao", responsive: true, mission: "TASK-002", imgStatus: "待处理", location: { top: '55%', left: '25%' }, lastUpdate: "1分钟前" },
    { id: "DF-9Z3", battery: 62, status: "运输中", pilot: "Chen Wei", responsive: true, mission: "TASK-003", imgStatus: "成功", location: { top: '40%', left: '60%' }, lastUpdate: "10分钟前" },
    { id: "DF-2A4", battery: 95, status: "在线", pilot: "Maria Garcia", responsive: true, mission: "TASK-004", imgStatus: "失败", location: { top: '65%', left: '70%' }, lastUpdate: "5分钟前" },
    { id: "DF-4B5", battery: 0, status: "离线", pilot: "John Smith", responsive: false, mission: "待命", imgStatus: "不适用", location: { top: '20%', left: '20%' }, lastUpdate: "30分钟前" },
    { id: "DF-3C6", battery: 72, status: "在线", pilot: "Li Ming", responsive: true, mission: "TASK-005", imgStatus: "待处理", location: { top: '45%', left: '35%' }, lastUpdate: "8分钟前" },
    { id: "DF-8D7", battery: 45, status: "运输中", pilot: "Sarah Johnson", responsive: true, mission: "TASK-006", imgStatus: "失败", location: { top: '70%', left: '45%' }, lastUpdate: "2分钟前" },
    { id: "DF-1E8", battery: 88, status: "在线", pilot: "Wang Lei", responsive: true, mission: "TASK-007", imgStatus: "成功", location: { top: '25%', left: '55%' }, lastUpdate: "6分钟前" },
    { id: "DF-5F9", battery: 33, status: "在线", pilot: "Zhang Wei", responsive: true, mission: "TASK-008", imgStatus: "待处理", location: { top: '35%', left: '30%' }, lastUpdate: "4分钟前" },
    { id: "DF-0G1", battery: 91, status: "运输中", pilot: "Emma Wilson", responsive: true, mission: "TASK-009", imgStatus: "成功", location: { top: '60%', left: '50%' }, lastUpdate: "7分钟前" },
    { id: "DF-7H2", battery: 67, status: "在线", pilot: "Liu Feng", responsive: true, mission: "TASK-010", imgStatus: "失败", location: { top: '50%', left: '65%' }, lastUpdate: "9分钟前" },
    { id: "DF-2I3", battery: 54, status: "警告", pilot: "David Brown", responsive: true, mission: "TASK-011", imgStatus: "待处理", location: { top: '75%', left: '40%' }, lastUpdate: "12分钟前" },
    { id: "DF-9J4", battery: 78, status: "在线", pilot: "Chen Xia", responsive: true, mission: "TASK-012", imgStatus: "成功", location: { top: '40%', left: '75%' }, lastUpdate: "15分钟前" },
    { id: "DF-4K5", battery: 29, status: "运输中", pilot: "Michael Lee", responsive: true, mission: "TASK-013", imgStatus: "失败", location: { top: '65%', left: '35%' }, lastUpdate: "3分钟前" },
    { id: "DF-1L6", battery: 82, status: "在线", pilot: "Wang Fang", responsive: true, mission: "TASK-014", imgStatus: "待处理", location: { top: '30%', left: '60%' }, lastUpdate: "11分钟前" },
    { id: "DF-6M7", battery: 41, status: "警告", pilot: "James Chen", responsive: true, mission: "TASK-015", imgStatus: "成功", location: { top: '55%', left: '55%' }, lastUpdate: "14分钟前" },
  ])

  const assignedTasks = ref<AssignedTask[]>([
    { id: "TASK-001", droneId: "DF-7X1", mission: "配送至朝阳区CBD", status: '进行中' },
    { id: "TASK-003", droneId: "DF-9Z3", mission: "配送至西城区金融街", status: '进行中' },
    { id: "TASK-004", droneId: "DF-2A4", mission: "配送至东城区王府井", status: '待处理' },
  ])

  const eventLogData = ref<EventLog[]>([
    { type: "低电量", droneId: "DF-6Y2", time: "2分钟前", details: "电量剩余18%" },
    { type: "图像传输失败", droneId: "DF-2A4", time: "5分钟前", details: "传输中断" },
    { type: "偏离警报", droneId: "DF-9Z3", time: "15分钟前", details: "偏离航线25米" },
    { type: "飞行员无响应", droneId: "DF-4B5", time: "28分钟前", details: "5分钟无响应" },
  ])

  const alertTrendsData = ref<AlertTrend[]>([
    { type: "偏离", count: 3 },
    { type: "低电量", count: 8 },
    { type: "无响应", count: 2 },
    { type: "任务失败", count: 5 },
  ])

  // 计算属性
  const onlineDrones = computed(() => drones.value.filter((d: Drone) => d.status !== '离线'))
  const activeTasks = computed(() => assignedTasks.value.filter((t: AssignedTask) => t.status === '进行中'))
  const totalAlerts = computed(() => eventLogData.value.length)

  // 方法
  const updateDroneImageStatus = (droneId: string, status: Drone['imgStatus']) => {
    const drone = drones.value.find((d: Drone) => d.id === droneId)
    if (drone) {
      drone.imgStatus = status
      drone.lastUpdate = '刚刚'
    }
  }

  const addTask = (task: Omit<AssignedTask, 'id'>) => {
    const newId = `TASK-${String(assignedTasks.value.length + 1).padStart(3, '0')}`
    assignedTasks.value.push({ ...task, id: newId })
  }

  const updateTask = (id: string, updates: Partial<AssignedTask>) => {
    const index = assignedTasks.value.findIndex((t: AssignedTask) => t.id === id)
    if (index !== -1) {
      // 使用类型断言来确保类型安全
      assignedTasks.value[index] = { ...assignedTasks.value[index], ...updates } as AssignedTask
    }
  }

  const deleteTask = (id: string) => {
    assignedTasks.value = assignedTasks.value.filter((t: AssignedTask) => t.id !== id)
  }

  return {
    // 状态
    drones,
    assignedTasks,
    eventLogData,
    alertTrendsData,
    
    // 计算属性
    onlineDrones,
    activeTasks,
    totalAlerts,
    
    // 方法
    updateDroneImageStatus,
    addTask,
    updateTask,
    deleteTask,
  }
}) 