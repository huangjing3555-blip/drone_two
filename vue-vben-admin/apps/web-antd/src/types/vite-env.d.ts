/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Vite内置环境变量
  readonly MODE: string
  readonly BASE_URL: string
  readonly PROD: boolean
  readonly DEV: boolean
  readonly SSR: boolean
  
  // 项目自定义环境变量
  readonly VITE_ROUTER_HISTORY: string
  readonly VITE_BASE: string
  readonly VITE_API_URL?: string
  readonly VITE_GLOB_API_URL?: string
  readonly VITE_GLOB_WS_URL?: string
  readonly VITE_WS_URL?: string
  readonly VITE_APP_VERSION?: string
  readonly VITE_APP_NAMESPACE?: string
  readonly VITE_USE_MOCK?: string
  readonly VITE_DEBUG?: string
  readonly VITE_APP_STORE_SECURE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
