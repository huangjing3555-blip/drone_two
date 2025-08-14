<script setup lang="ts">
import type { ToolbarType } from './types';

import { preferences, usePreferences } from '@vben/preferences';

import { Copyright } from '../basic/copyright';
import AuthenticationFormView from './form.vue';
import SloganIcon from './icons/slogan.vue';
import Toolbar from './toolbar.vue';

interface Props {
  appName?: string;
  logo?: string;
  pageTitle?: string;
  pageDescription?: string;
  sloganImage?: string;
  toolbar?: boolean;
  copyright?: boolean;
  toolbarList?: ToolbarType[];
  clickLogo?: () => void;
}

withDefaults(defineProps<Props>(), {
  appName: '',
  copyright: true,
  logo: '',
  pageDescription: '',
  pageTitle: '',
  sloganImage: '',
  toolbar: true,
  toolbarList: () => ['color', 'language', 'layout', 'theme'],
  clickLogo: () => {},
});

const { authPanelCenter, authPanelLeft, authPanelRight, isDark } =
  usePreferences();
</script>

<template>
  <div
    :class="[isDark]"
    class="flex min-h-full w-full select-none overflow-x-hidden"
  >
    <template v-if="toolbar">
      <slot name="toolbar">
        <Toolbar :toolbar-list="toolbarList" />
      </slot>
    </template>

    <!-- 左侧面板 -->
    <div
      v-if="true"
      class="relative min-h-full flex-1 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900"
    >
      <!-- 背景装饰 -->
      <div class="login-background absolute left-0 top-0 size-full"></div>

      <div
        class="relative flex h-full flex-col items-center justify-center px-12"
      >
        <div class="flex flex-col items-center justify-center space-y-8">
          <!-- Logo -->
          <div
            class="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-xl"
          >
            <svg
              class="h-12 w-12 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </div>

          <!-- 标题 -->
          <div class="text-center">
            <h1 class="mb-3 text-4xl font-bold text-gray-900 dark:text-white">
              无人机物流管理系统
            </h1>
            <p class="mb-2 text-xl text-gray-600 dark:text-gray-300">
              智能化无人机物流管理，让空域更安全有序
            </p>
            <div class="text-lg font-medium text-blue-600 dark:text-blue-400">
              🚁 高效 · 安全 · 智能
            </div>
          </div>

          <!-- 图标 -->
          <SloganIcon
            :alt="appName"
            class="animate-float h-48 w-48 opacity-80 dark:opacity-70"
          />
        </div>
      </div>
    </div>

    <!-- 右侧登录表单 -->
    <div
      v-if="true"
      class="flex-center ml-auto w-[40%] bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-800 dark:via-gray-700 dark:to-blue-900"
    >
      <div class="login-background absolute left-0 top-0 size-full"></div>

      <div
        class="absolute bottom-1/4 right-10 text-indigo-200 opacity-20 dark:text-indigo-800"
      >
        <svg class="h-24 w-24" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
      </div>

      <div
        class="absolute right-1/4 top-1/3 h-2 w-2 animate-pulse rounded-full bg-indigo-300 dark:bg-indigo-600"
      ></div>
      <div
        class="absolute right-1/3 top-1/2 h-1 w-1 animate-ping rounded-full bg-purple-300 dark:bg-purple-600"
      ></div>

      <AuthenticationFormView class="shadow-float h-full w-full">
        <template v-if="copyright" #copyright>
          <slot name="copyright">
            <Copyright
              v-if="preferences.copyright.enable"
              v-bind="preferences.copyright"
            />
          </slot>
        </template>
      </AuthenticationFormView>
    </div>
  </div>
</template>

<style scoped>
.login-background {
  background: linear-gradient(
    154deg,
    #07070915 30%,
    hsl(var(--primary) / 30%) 48%,
    #07070915 64%
  );
  filter: blur(100px);
}

.dark {
  .login-background {
    background: linear-gradient(
      154deg,
      #07070915 30%,
      hsl(var(--primary) / 20%) 48%,
      #07070915 64%
    );
    filter: blur(100px);
  }
}
</style>
