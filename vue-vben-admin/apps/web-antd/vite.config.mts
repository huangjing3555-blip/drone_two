import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { resolve } from 'path';
import { fileURLToPath, URL } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

function getApiTarget(): string {
  const envApiUrl = process.env.VITE_API_URL || process.env.VITE_GLOB_API_URL;
  if (envApiUrl) {
    try {
      const url = new URL(envApiUrl);
      return `${url.protocol}//${url.host}`;
    } catch {
      return envApiUrl.replace('/api', '');
    }
  }
  return 'http://localhost:8080';
}

export default defineConfig(({ command, mode }: { command: string; mode: string }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiTarget = getApiTarget();

  return {
    plugins: [
      vue({
        script: {
          defineModel: true,
          propsDestructure: true
        }
      }), 
      vueJsx()
    ],
    resolve: {
      alias: {
        '#': fileURLToPath(new URL('./src', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      }
    },
    server: {
      port: 5666,
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
        },
        '/ws': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
        },
      },
    },
    build: {
      target: 'es2015',
      outDir: 'dist',
      sourcemap: mode === 'development',
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue', 'vue-router'],
            antd: ['ant-design-vue'],
            element: ['element-plus'],
            echarts: ['echarts', 'vue-echarts'],
            utils: ['@vueuse/core', 'dayjs', 'axios']
          }
        }
      }
    },
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'pinia',
        'ant-design-vue',
        'element-plus',
        '@vueuse/core',
        'echarts',
        'vue-echarts'
      ]
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@import "@/style/variables.scss";`
        }
      }
    }
  };
});
