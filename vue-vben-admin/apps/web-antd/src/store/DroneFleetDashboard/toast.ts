import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Toast } from '#/types/DroneFleetDashboard'

// Toast通知状态管理store
export const useToastStore = defineStore('toast', () => {
  // 状态
  const toasts = ref<Toast[]>([])
  
  // 常量
  const TOAST_LIMIT = 5
  const TOAST_REMOVE_DELAY = 1000000
  
  // 生成唯一ID
  let count = 0
  const genId = () => {
    count = (count + 1) % Number.MAX_SAFE_INTEGER
    return count.toString()
  }

  // 添加Toast
  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = genId()
    const newToast: Toast = {
      ...toast,
      id,
      open: true,
      onOpenChange: (open: boolean) => {
        if (!open) dismissToast(id)
      }
    }
    
    toasts.value = [newToast, ...toasts.value].slice(0, TOAST_LIMIT)
    
    return {
      id,
      dismiss: () => dismissToast(id),
      update: (updates: Partial<Toast>) => updateToast(id, updates)
    }
  }

  // 更新Toast
  const updateToast = (id: string, updates: Partial<Toast>) => {
    const index = toasts.value.findIndex((t: Toast) => t.id === id)
    if (index !== -1) {
      toasts.value[index] = { ...toasts.value[index], ...updates } as Toast
    }
  }

  // 关闭Toast
  const dismissToast = (id?: string) => {
    if (id) {
      const index = toasts.value.findIndex((t: Toast) => t.id === id)
      if (index !== -1 && toasts.value[index]) {
        toasts.value[index].open = false
        // 延迟移除
        setTimeout(() => {
          toasts.value = toasts.value.filter((t: Toast) => t.id !== id)
        }, 300)
      }
    } else {
      // 关闭所有Toast
      toasts.value.forEach((toast: Toast) => {
        toast.open = false
      })
      setTimeout(() => {
        toasts.value = []
      }, 300)
    }
  }

  // 移除Toast
  const removeToast = (id?: string) => {
    if (id) {
      toasts.value = toasts.value.filter((t: Toast) => t.id !== id)
    } else {
      toasts.value = []
    }
  }

  return {
    // 状态
    toasts,
    
    // 方法
    addToast,
    updateToast,
    dismissToast,
    removeToast,
  }
}) 