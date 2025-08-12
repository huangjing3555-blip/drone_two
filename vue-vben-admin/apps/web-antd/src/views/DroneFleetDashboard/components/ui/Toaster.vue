<template>
  <div class="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]">
    <Toast
      v-for="toast in toasts"
      :key="toast.id"
      :open="toast.open"
      :title="toast.title"
      :description="toast.description"
      :variant="toast.variant"
      @close="dismissToast(toast.id)"
    />
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useToastStore } from '../../stores/toast'
import Toast from './Toast.vue'

// 使用Toast store
const toastStore = useToastStore()
const { toasts } = storeToRefs(toastStore)
const { dismissToast } = toastStore
</script> 