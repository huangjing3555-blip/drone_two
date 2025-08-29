<template>
  <div class="flex flex-col w-full min-h-screen bg-background p-4 md:p-8">
    <!-- Toast通知组件 -->
    <Toaster />
         <!-- 页面标题 -->
     <div class="mb-6">
       <div class="flex items-center justify-between">
         <div>
           <h1 class="text-2xl md:text-3xl font-bold tracking-tight">任务分配管理</h1>
           <p class="text-muted-foreground">新增、编辑或删除无人机任务</p>
         </div>
         <Button @click="router.push('/drone-fleet-dashboard')" variant="outline" class="bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-700/50">
           <ArrowLeft class="mr-2 h-4 w-4" />
           返回仪表板
         </Button>
       </div>
     </div>

    <!-- 工具栏 -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 p-4 bg-slate-50/50 dark:bg-slate-800/30 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
      <div class="flex items-center gap-4">
        <Button @click="openTaskForm()" class="bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40">
          <PlusCircle class="mr-2 h-4 w-4" />
          新增任务
        </Button>
        <div class="flex items-center gap-2">
          <Label for="status-filter">状态筛选:</Label>
          <Select
            id="status-filter"
            v-model="statusFilter"
            :options="statusOptions"
            class="w-32"
          />
        </div>
      </div>
      
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2">
          <Label for="page-size">每页显示:</Label>
          <Select
            id="page-size"
            v-model="pageSize"
            :options="pageSizeOptions"
            class="w-20"
          />
        </div>
        <div class="text-sm text-muted-foreground">
          共 {{ totalTasks }} 条任务
        </div>
      </div>
    </div>

    <!-- 任务表格 -->
    <Card class="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow class="bg-slate-50 dark:bg-slate-800/60">
              <TableHead class="bg-slate-100 dark:bg-slate-700/80">任务ID</TableHead>
              <TableHead class="bg-slate-100 dark:bg-slate-700/80">无人机ID</TableHead>
              <TableHead class="bg-slate-100 dark:bg-slate-700/80">飞手</TableHead>
              <TableHead class="bg-slate-100 dark:bg-slate-700/80">任务内容</TableHead>
              <TableHead class="bg-slate-100 dark:bg-slate-700/80">创建时间</TableHead>
              <TableHead class="bg-slate-100 dark:bg-slate-700/80">状态</TableHead>
              <TableHead class="text-right bg-slate-100 dark:bg-slate-700/80">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="task in paginatedTasks" :key="task.id">
              <TableCell class="font-medium">#{{ task.id }}</TableCell>
              <TableCell>{{ task.droneId }}</TableCell>
              <TableCell>{{ getPilotName(task.droneId) }}</TableCell>
              <TableCell class="max-w-xs truncate">{{ task.mission }}</TableCell>
              <TableCell>{{ task.createdAt }}</TableCell>
              <TableCell>
                <Badge :variant="getStatusVariant(task.status)">
                  {{ task.status }}
                </Badge>
              </TableCell>
              <TableCell class="text-right space-x-2">
                <Button variant="ghost" size="icon" @click="editTask(task)">
                  <Edit class="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" @click="confirmDeleteTask(task)">
                  <Trash2 class="h-4 w-4 text-destructive" />
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <!-- 分页控件 -->
    <div class="flex items-center justify-between mt-6">
      <div class="text-sm text-muted-foreground">
        显示第 {{ startIndex + 1 }} - {{ endIndex }} 条，共 {{ totalTasks }} 条
      </div>
      
      <div class="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          :disabled="currentPage === 1"
          @click="currentPage = 1"
        >
          <ChevronsLeft class="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          <ChevronLeft class="h-4 w-4" />
        </Button>
        
        <div class="flex items-center gap-1">
          <Button
            v-for="page in visiblePages"
            :key="page"
            variant="outline"
            size="sm"
            :class="page === currentPage ? 'bg-primary text-primary-foreground' : ''"
            @click="currentPage = page"
          >
            {{ page }}
          </Button>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          <ChevronRight class="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="currentPage === totalPages"
          @click="currentPage = totalPages"
        >
          <ChevronsRight class="h-4 w-4" />
        </Button>
      </div>
    </div>

    <!-- 任务表单对话框 -->
    <Dialog :open="isTaskFormOpen" @update:open="closeTaskForm">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ taskToEdit ? '编辑任务' : '新增任务' }}</DialogTitle>
          <DialogDescription>
            {{ taskToEdit ? '修改任务详情并保存。' : '选择一架无人机并为其分配新任务。' }}
          </DialogDescription>
        </DialogHeader>
        <div class="grid gap-4 py-4" @click.stop>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">无人机</Label>
            <Select
              v-model="taskForm.droneId"
              :options="availableDrones"
              placeholder="选择一架可用的无人机"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">任务描述</Label>
            <Input
              v-model="taskForm.mission"
              placeholder="例如：紧急医疗包裹配送"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">任务状态</Label>
            <Select
              v-model="taskForm.status"
              :options="taskStatusOptions"
              class="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="closeTaskForm">取消</Button>
          <Button @click="saveTask">保存任务</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 删除任务确认对话框 -->
    <AlertDialog :open="!!taskToDelete" @update:open="taskToDelete = null">
      <template #title>确认删除任务？</template>
      <template #description>
        此操作无法撤销。这将永久删除任务 #{{ taskToDelete?.id }}: "{{ taskToDelete?.mission }}".
      </template>
      <template #actions>
        <Button variant="outline" @click="taskToDelete = null">取消</Button>
        <Button @click="deleteTask" variant="destructive">确认删除</Button>
      </template>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useDroneStore } from '../stores/drone'
import { useToastStore } from '../stores/toast'
import type { AssignedTask } from '../types/index'

 // 导入图标
 import {
   PlusCircle,
   Edit,
   Trash2,
   ChevronLeft,
   ChevronRight,
   ChevronsLeft,
   ChevronsRight,
   ArrowLeft
 } from 'lucide-vue-next'

// 导入UI组件
import Button from './ui/Button.vue'
import Card from './ui/Card.vue'
import CardContent from './ui/CardContent.vue'
import Table from './ui/Table.vue'
import TableHeader from './ui/TableHeader.vue'
import TableBody from './ui/TableBody.vue'
import TableRow from './ui/TableRow.vue'
import TableHead from './ui/TableHead.vue'
import TableCell from './ui/TableCell.vue'
import Badge from './ui/Badge.vue'
import Input from './ui/Input.vue'
import Label from './ui/Label.vue'
import Select from './ui/Select.vue'
import Dialog from './ui/Dialog.vue'
import DialogContent from './ui/DialogContent.vue'
import DialogHeader from './ui/DialogHeader.vue'
import DialogTitle from './ui/DialogTitle.vue'
import DialogDescription from './ui/DialogDescription.vue'
import DialogFooter from './ui/DialogFooter.vue'
import AlertDialog from './ui/AlertDialog.vue'
import Toaster from './ui/Toaster.vue'

// 使用stores和路由
const router = useRouter()
const droneStore = useDroneStore()
const toastStore = useToastStore()

// 从store获取数据
const { drones, assignedTasks } = storeToRefs(droneStore)
const { addTask, updateTask, deleteTask: deleteTaskFromStore } = droneStore
const { addToast } = toastStore

// 响应式状态
const currentPage = ref(1)
const pageSize = ref('10')
const statusFilter = ref('全部')
const taskToDelete = ref<AssignedTask | null>(null)
const taskToEdit = ref<AssignedTask | null>(null)
const isTaskFormOpen = ref(false)

// 任务表单数据
const taskForm = ref({
  droneId: '',
  mission: '',
  status: '待处理' as '待处理' | '进行中' | '已完成'
})

// 扩展的任务数据（模拟更多数据）
const extendedTasks = ref<AssignedTask[]>([
  // 原有的任务
  ...assignedTasks.value,
  // 新增的模拟任务
  {
    id: 'TASK-001',
    droneId: 'DF-001',
    mission: '城市配送 - 医疗物资紧急运输',
    status: '进行中',
    createdAt: '2024-01-15 09:30',
    pilot: '张三'
  },
  {
    id: 'TASK-002',
    droneId: 'DF-002',
    mission: '农业监测 - 农田病虫害检测',
    status: '已完成',
    createdAt: '2024-01-14 14:20',
    pilot: '李四'
  },
  {
    id: 'TASK-003',
    droneId: 'DF-003',
    mission: '安全巡逻 - 工业园区监控',
    status: '待处理',
    createdAt: '2024-01-15 10:15',
    pilot: '王五'
  },
  {
    id: 'TASK-004',
    droneId: 'DF-004',
    mission: '快递配送 - 偏远地区包裹投递',
    status: '进行中',
    createdAt: '2024-01-15 08:45',
    pilot: '赵六'
  },
  {
    id: 'TASK-005',
    droneId: 'DF-005',
    mission: '环境监测 - 空气质量检测',
    status: '已完成',
    createdAt: '2024-01-13 16:30',
    pilot: '钱七'
  },
  {
    id: 'TASK-006',
    droneId: 'DF-006',
    mission: '救援任务 - 山区搜救',
    status: '进行中',
    createdAt: '2024-01-15 11:00',
    pilot: '孙八'
  },
  {
    id: 'TASK-007',
    droneId: 'DF-007',
    mission: '建筑检查 - 桥梁结构检测',
    status: '待处理',
    createdAt: '2024-01-15 12:30',
    pilot: '周九'
  },
  {
    id: 'TASK-008',
    droneId: 'DF-008',
    mission: '电力巡检 - 输电线路检查',
    status: '已完成',
    createdAt: '2024-01-12 13:45',
    pilot: '吴十'
  },
  {
    id: 'TASK-009',
    droneId: 'DF-009',
    mission: '物流配送 - 电商包裹配送',
    status: '进行中',
    createdAt: '2024-01-15 09:15',
    pilot: '张伟'
  },
  {
    id: 'TASK-010',
    droneId: 'DF-010',
    mission: '测绘任务 - 地形测绘',
    status: '待处理',
    createdAt: '2024-01-15 14:20',
    pilot: '刘凤'
  },
  {
    id: 'TASK-011',
    droneId: 'DF-011',
    mission: '紧急救援 - 医疗设备运输',
    status: '进行中',
    createdAt: '2024-01-15 15:30',
    pilot: '陈夏'
  },
  {
    id: 'TASK-012',
    droneId: 'DF-012',
    mission: '农业喷洒 - 农药喷洒作业',
    status: '已完成',
    createdAt: '2024-01-11 10:00',
    pilot: '王菲'
  },
  {
    id: 'TASK-013',
    droneId: 'DF-013',
    mission: '安防监控 - 大型活动安保',
    status: '待处理',
    createdAt: '2024-01-15 16:45',
    pilot: '柳双'
  },
  {
    id: 'TASK-014',
    droneId: 'DF-014',
    mission: '快递配送 - 城市最后一公里',
    status: '进行中',
    createdAt: '2024-01-15 13:20',
    pilot: '孙俪'
  },
  {
    id: 'TASK-015',
    droneId: 'DF-015',
    mission: '环境监测 - 水质检测',
    status: '已完成',
    createdAt: '2024-01-10 11:30',
    pilot: '白雪'
  }
])

// 选项配置
const statusOptions = [
  { value: '全部', label: '全部状态' },
  { value: '待处理', label: '待处理' },
  { value: '进行中', label: '进行中' },
  { value: '已完成', label: '已完成' },
  { value: '已取消', label: '已取消' }
]

const pageSizeOptions = [
  { value: '5', label: '5条' },
  { value: '10', label: '10条' },
  { value: '20', label: '20条' },
  { value: '50', label: '50条' }
]

const taskStatusOptions = [
  { value: '待处理', label: '待处理' },
  { value: '进行中', label: '进行中' },
  { value: '已完成', label: '已完成' },
  { value: '已取消', label: '已取消' }
]

// 计算属性
const filteredTasks = computed(() => {
  let tasks = extendedTasks.value
  if (statusFilter.value !== '全部') {
    tasks = tasks.filter(task => task.status === statusFilter.value)
  }
  return tasks
})

const totalTasks = computed(() => filteredTasks.value.length)

const totalPages = computed(() => Math.ceil(totalTasks.value / parseInt(pageSize.value)))

const startIndex = computed(() => (currentPage.value - 1) * parseInt(pageSize.value))

const endIndex = computed(() => Math.min(startIndex.value + parseInt(pageSize.value), totalTasks.value))

const paginatedTasks = computed(() => {
  return filteredTasks.value.slice(startIndex.value, endIndex.value)
})

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)
  
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

const availableDrones = computed(() => {
  if (!drones.value || drones.value.length === 0) {
    return []
  }
  return drones.value
    .filter(d => d.status !== '离线')
    .map(d => ({ value: d.id, label: `${d.id} (${d.pilot}) - ${d.battery}%` }))
})

// 方法
const getPilotName = (droneId: string) => {
  // 首先从任务数据中查找飞手名字
  const task = extendedTasks.value.find(t => t.droneId === droneId)
  if (task?.pilot) {
    return task.pilot
  }
  
  // 如果任务中没有飞手信息，则从无人机数据中查找
  if (!drones.value) return 'N/A'
  const drone = drones.value.find(d => d.id === droneId)
  return drone?.pilot || 'N/A'
}

const getStatusVariant = (status: string) => {
  switch (status) {
    case '进行中': return 'secondary'
    case '已完成': return 'default'
    case '已取消': return 'destructive'
    default: return 'outline'
  }
}

const openTaskForm = (task?: AssignedTask) => {
  if (task) {
    taskToEdit.value = task
    taskForm.value = {
      droneId: task.droneId,
      mission: task.mission,
      status: task.status
    }
  } else {
    taskToEdit.value = null
    taskForm.value = {
      droneId: '',
      mission: '',
      status: '待处理'
    }
  }
  isTaskFormOpen.value = true
}

const closeTaskForm = () => {
  isTaskFormOpen.value = false
  taskToEdit.value = null
  taskForm.value = {
    droneId: '',
    mission: '',
    status: '待处理'
  }
}

const saveTask = () => {
  if (!taskForm.value.droneId || !taskForm.value.mission) {
    addToast({
      title: "错误",
      description: "请选择一个无人机并输入任务描述。",
      variant: "destructive"
    })
    return
  }

  if (taskToEdit.value) {
    // 编辑现有任务
    const index = extendedTasks.value.findIndex(t => t.id === taskToEdit.value?.id)
    if (index !== -1) {
      extendedTasks.value[index] = {
        ...taskToEdit.value,
        droneId: taskForm.value.droneId,
        mission: taskForm.value.mission,
        status: taskForm.value.status
      }
    }
    addToast({
      title: "任务已更新",
      description: `任务 #${taskToEdit.value.id} 已成功更新。`
    })
  } else {
    // 添加新任务
    const newTask: AssignedTask = {
      id: `TASK-${Date.now()}`,
      droneId: taskForm.value.droneId,
      mission: taskForm.value.mission,
      status: taskForm.value.status,
      createdAt: new Date().toLocaleString()
    }
    extendedTasks.value.unshift(newTask)
    addToast({
      title: "任务已创建",
      description: `新任务已成功创建。`
    })
  }
  closeTaskForm()
}

const editTask = (task: AssignedTask) => {
  openTaskForm(task)
}

const confirmDeleteTask = (task: AssignedTask) => {
  taskToDelete.value = task
}

const deleteTask = () => {
  if (taskToDelete.value) {
    const index = extendedTasks.value.findIndex(t => t.id === taskToDelete.value?.id)
    if (index !== -1) {
      extendedTasks.value.splice(index, 1)
    }
    addToast({
      title: "任务已删除",
      description: `任务 #${taskToDelete.value.id} 已成功删除。`,
      variant: "destructive"
    })
    taskToDelete.value = null
  }
}

// 监听分页变化
const handlePageSizeChange = () => {
  currentPage.value = 1
}

// 监听状态筛选变化
const handleStatusFilterChange = () => {
  currentPage.value = 1
}

// 生命周期
onMounted(() => {
  // 初始化时重置到第一页
  currentPage.value = 1
})
</script> 