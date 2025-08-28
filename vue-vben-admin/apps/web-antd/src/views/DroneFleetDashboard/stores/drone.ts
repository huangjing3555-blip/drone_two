import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Drone, EventLog, AlertTrend, AssignedTask } from '../types/index'

// 无人机状态管理store
export const useDroneStore = defineStore('drone', () => {
  // 状态数据
  const drones = ref<Drone[]>([
    { id: "DF-001", battery: 85, status: "在线", pilot: "张三", responsive: true, mission: "TASK-001", imgStatus: "成功", location: { top: '30%', left: '40%' }, lastUpdate: "3分钟前", imageUrl: "/images/delivery-1.jpg" },
    { id: "DF-002", battery: 18, status: "警告", pilot: "李四", responsive: true, mission: "TASK-002", imgStatus: "待处理", location: { top: '55%', left: '25%' }, lastUpdate: "1分钟前", imageUrl: "/images/delivery-2.jpg" },
    { id: "DF-003", battery: 62, status: "运输中", pilot: "王五", responsive: true, mission: "TASK-003", imgStatus: "成功", location: { top: '40%', left: '60%' }, lastUpdate: "10分钟前", imageUrl: "/images/delivery-3.jpg" },
    { id: "DF-004", battery: 95, status: "在线", pilot: "赵六", responsive: true, mission: "TASK-004", imgStatus: "失败", location: { top: '65%', left: '70%' }, lastUpdate: "5分钟前", imageUrl: "/images/delivery-4.jpg" },
    { id: "DF-005", battery: 0, status: "离线", pilot: "钱七", responsive: false, mission: "待命", imgStatus: "不适用", location: { top: '20%', left: '20%' }, lastUpdate: "30分钟前", imageUrl: "/images/delivery-5.jpg" },
    { id: "DF-006", battery: 72, status: "在线", pilot: "孙八", responsive: true, mission: "TASK-005", imgStatus: "待处理", location: { top: '45%', left: '35%' }, lastUpdate: "8分钟前", imageUrl: "/images/delivery-6.jpg" },
    { id: "DF-007", battery: 45, status: "运输中", pilot: "周九", responsive: true, mission: "TASK-006", imgStatus: "失败", location: { top: '70%', left: '45%' }, lastUpdate: "2分钟前", imageUrl: "/images/delivery-1.jpg" },
    { id: "DF-008", battery: 88, status: "在线", pilot: "吴十", responsive: true, mission: "TASK-007", imgStatus: "成功", location: { top: '25%', left: '55%' }, lastUpdate: "6分钟前", imageUrl: "/images/delivery-2.jpg" },
    { id: "DF-009", battery: 33, status: "在线", pilot: "张伟", responsive: true, mission: "TASK-008", imgStatus: "待处理", location: { top: '35%', left: '30%' }, lastUpdate: "4分钟前", imageUrl: "/images/delivery-3.jpg" },
    { id: "DF-010", battery: 91, status: "运输中", pilot: "刘凤", responsive: true, mission: "TASK-009", imgStatus: "成功", location: { top: '60%', left: '50%' }, lastUpdate: "7分钟前", imageUrl: "/images/delivery-4.jpg" },
    { id: "DF-011", battery: 67, status: "在线", pilot: "陈夏", responsive: true, mission: "TASK-010", imgStatus: "失败", location: { top: '50%', left: '65%' }, lastUpdate: "9分钟前", imageUrl: "/images/delivery-5.jpg" },
    { id: "DF-012", battery: 54, status: "警告", pilot: "王菲", responsive: true, mission: "TASK-011", imgStatus: "待处理", location: { top: '75%', left: '40%' }, lastUpdate: "12分钟前", imageUrl: "/images/delivery-6.jpg" },
    { id: "DF-013", battery: 78, status: "在线", pilot: "柳双", responsive: true, mission: "TASK-012", imgStatus: "成功", location: { top: '40%', left: '75%' }, lastUpdate: "15分钟前", imageUrl: "/images/delivery-1.jpg" },
    { id: "DF-014", battery: 29, status: "运输中", pilot: "孙俪", responsive: true, mission: "TASK-013", imgStatus: "失败", location: { top: '65%', left: '35%' }, lastUpdate: "3分钟前", imageUrl: "/images/delivery-2.jpg" },
    { id: "DF-015", battery: 82, status: "在线", pilot: "白雪", responsive: true, mission: "TASK-014", imgStatus: "待处理", location: { top: '30%', left: '60%' }, lastUpdate: "11分钟前", imageUrl: "/images/delivery-3.jpg" },
    { id: "DF-016", battery: 41, status: "警告", pilot: "唐捐", responsive: true, mission: "TASK-015", imgStatus: "成功", location: { top: '55%', left: '55%' }, lastUpdate: "14分钟前", imageUrl: "/images/delivery-4.jpg" },
  ])

  const assignedTasks = ref<AssignedTask[]>([
    { id: "TASK-001", droneId: "DF-001", mission: "配送至天河CBD", status: '进行中' },
    { id: "TASK-003", droneId: "DF-002", mission: "配送至黄埔区新港东路", status: '进行中' },
    { id: "TASK-004", droneId: "DF-003", mission: "配送至白云区钟落潭镇", status: '待处理' },
  ])

  const eventLogData = ref<EventLog[]>([
    { type: "低电量", droneId: "DF-002", time: "2分钟前", details: "电量剩余18%" },
    { type: "图像传输失败", droneId: "DF-004", time: "5分钟前", details: "传输中断" },
    { type: "偏离警报", droneId: "DF-003", time: "15分钟前", details: "偏离航线25米" },
    { type: "飞行员无响应", droneId: "DF-005", time: "28分钟前", details: "5分钟无响应" },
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