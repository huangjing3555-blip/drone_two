// 无人机数据类型定义
export interface Drone {
  id: string
  battery: number
  status: '在线' | '警告' | '运输中' | '离线'
  pilot: string
  responsive: boolean
  mission: string
  imgStatus: '成功' | '失败' | '待处理' | '不适用'
  location: { top: string; left: string }
  lastUpdate: string
  imageUrl?: string // 新增字段：图片URL
}

// 事件日志数据类型定义
export interface EventLog {
  type: string
  droneId: string
  time: string
  details: string
}

// 警报趋势数据类型定义
export interface AlertTrend {
  type: string
  count: number
}

// 分配任务数据类型定义
export interface AssignedTask {
  id: number | string
  droneId: string
  mission: string
  status: '进行中' | '待处理' | '已完成'
  createdAt?: string
  pilotId?: string
}

// AI摘要结果类型定义
export interface AISummaryResult {
  summary: string
  recommendations: string[]
}

// Toast通知类型定义
export interface Toast {
  id: string
  title?: string
  description?: string
  variant?: 'default' | 'destructive'
  action?: any
  open?: boolean
  onOpenChange?: (open: boolean) => void
} 