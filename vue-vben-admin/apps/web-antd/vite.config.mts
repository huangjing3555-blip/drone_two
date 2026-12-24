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
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '#': fileURLToPath(new URL('./src', import.meta.url)),
        '~': fileURLToPath(new URL('./', import.meta.url)),
      }
    },
    server: {
      port: 5666,
      host: process.env.PRIVACY_LOCAL_DEMO === 'true' ? '127.0.0.1' : '0.0.0.0',
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api/, '/api')
        },
        '/ws': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/ws/, '/ws')
        },
        '/mqtt': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
          secure: false
        }
      },
    },
    build: {
      // Paillier uses native BigInt, which cannot be transpiled to ES2015.
      target: 'es2020',
      outDir: 'dist',
      sourcemap: mode === 'development',
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia'],
            antd: ['ant-design-vue'],
            element: ['element-plus'],
            echarts: ['echarts', 'vue-echarts'],
            maps: ['ol', 'ol/Map', 'ol/View', 'ol/layer/Tile', 'ol/layer/Vector', 'ol/source/Vector', 'ol/source/OSM', 'ol/Feature', 'ol/geom/Point', 'ol/style'],
            websocket: ['sockjs-client', 'webstomp-client'],
            utils: ['@vueuse/core', 'dayjs', 'axios', 'lucide-vue-next']
          },
          assetFileNames: (assetInfo) => {
            if (!assetInfo.name) {
              return 'assets/[name]-[hash].[ext]';
            }
            const info = assetInfo.name.split('.');
            const ext = info[info.length - 1];
            if (/\.(css)$/.test(assetInfo.name)) {
              return `assets/css/[name]-[hash].${ext}`;
            }
            if (/\.(png|jpe?g|svg|gif|tiff|bmp|ico)$/i.test(assetInfo.name)) {
              return `assets/images/[name]-[hash].${ext}`;
            }
            return `assets/[name]-[hash].${ext}`;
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
        'vue-echarts',
        'ol',
        'ol/Map',
        'ol/View',
        'ol/layer/Tile',
        'ol/layer/Vector',
        'ol/source/Vector',
        'ol/source/OSM',
        'ol/Feature',
        'ol/geom/Point',
        'ol/style',
        'sockjs-client',
        'webstomp-client',
        'lucide-vue-next'
      ],
      exclude: ['vue-demi']
    },
    css: {
  preprocessorOptions: {
    scss: {
      additionalData(content: string, filepath: string) {
        // 如果是 .vue 单文件组件，直接返回原内容
        if (filepath.endsWith('.vue')) return content;
        // 普通 .scss 文件才自动 import
        return `@import "@/style/variables.scss";${content}`;
      },
    },
  },
},
    define: {
      __VUE_OPTIONS_API__: true,
      __VUE_PROD_DEVTOOLS__: false
    }
  };
});
