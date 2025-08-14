import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:shield',
      order: -10,
      title: '超级管理员',
      authority: ['super'],
    },
    name: 'SuperAdmin',
    path: '/super',
    redirect: '/super/dashboard',
    children: [
      {
        name: 'SuperDashboard',
        path: '/super/dashboard',
        component: () => import('#/views/DroneFleetDashboard/DroneDashboardWrapper.vue'),
        meta: {
          icon: 'lucide:layout-dashboard',
          title: '超级管理员仪表板',
          order: 1,
          authority: ['super'],
        },
      },
      {
        name: 'DeliveryOrders',
        path: '/super/delivery',
        component: () => import('#/views/deliveryorders/deliveryorders.vue'),
        meta: {
          icon: 'lucide:package',
          title: '配送订单管理',
          order: 2,
          authority: ['super'],
        },
      },
      {
        name: 'DroneRegistration',
        path: '/super/drone-registration',
        component: () => import('#/views/dashboard/drone-registration/index.vue'),
        meta: {
          icon: 'lucide:drone',
          title: '无人机注册',
          order: 3,
          authority: ['super'],
        },
      },
      {
        name: 'DroneStatus',
        path: '/super/drone-status',
        component: () => import('#/views/dashboard/drone-status/index.vue'),
        meta: {
          icon: 'lucide:activity',
          title: '无人机状态监控',
          order: 4,
          authority: ['super'],
        },
      },
      {
        name: 'GeofenceManagement',
        path: '/super/geofence',
        component: () => import('#/views/dashboard/geofence/index.vue'),
        meta: {
          icon: 'lucide:map-pin',
          title: '地理围栏管理',
          order: 5,
          authority: ['super'],
        },
      },
      // {
      //   name: 'DataAnalytics',
      //   path: '/super/analytics',
      //   component: () => import('#/views/super/DataAnalytics.vue'),
      //   meta: {
      //     icon: 'lucide:bar-chart-3',
      //     title: '数据分析',
      //     order: 11,
      //     authority: ['super'],
      //   },
      // },
      // {
      //   name: 'BackupRestore',
      //   path: '/super/backup',
      //   component: () => import('#/views/super/BackupRestore.vue'),
      //   meta: {
      //     icon: 'lucide:database',
      //     title: '备份恢复',
      //     order: 12,
      //     authority: ['super'],
      //   },
      // },
    ],
  },
];

export default routes;
