<template>
  <div class="relative">
    <select
      :class="[
        'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        $attrs.class
      ]"
      :value="modelValue || ''"
      @change="handleChange"
      @click.stop
      @mousedown.stop
      v-bind="$attrs"
    >
      <option value="" disabled v-if="placeholder">{{ placeholder }}</option>
      <option
        v-for="option in safeOptions"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// 定义组件属性
interface Props {
  modelValue?: string
  placeholder?: string
  options: Array<{ value: string; label: string }>
}

// 定义事件
interface Emits {
  (e: 'update:modelValue', value: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 安全的选项数组
const safeOptions = computed(() => {
  if (!props.options || !Array.isArray(props.options)) {
    return []
  }
  return props.options.filter(option => 
    option && typeof option === 'object' && 
    'value' in option && 'label' in option
  )
})

// 处理选择变化
const handleChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
}
</script> 