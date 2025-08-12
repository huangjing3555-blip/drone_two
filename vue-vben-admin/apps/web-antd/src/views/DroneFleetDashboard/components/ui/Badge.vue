<template>
  <div
    :class="[
      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
      variantClasses[variant]
    ]"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
// 定义组件属性
interface Props {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success'
}

// 设置默认属性
const props = withDefaults(defineProps<Props>(), {
  variant: 'default'
})

// 样式类映射
const variantClasses = {
  default: 'border-transparent bg-slate-600 text-white hover:bg-slate-700',
  secondary: 'border-transparent bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600',
  destructive: 'border-transparent bg-red-600 text-white hover:bg-red-700',
  outline: 'border-slate-300 text-slate-700 bg-transparent hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800',
  success: 'border-transparent bg-green-500 text-white hover:bg-green-600'
}
</script> 