import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: $t('page.dashboard.title'),
      authority: ['super'], // 只有super角色可以访问
    },
    name: 'Dashboard',
    path: '/dashboard',
    redirect: '/drone-fleet-dashboard',
    children: [
      {
        name: 'PrivacyRatingStatistics',
        path: '/privacy-rating-statistics',
        component: () => import('#/views/dashboard/privacy/PrivacyStatistics.vue'),
        meta: { icon: 'lucide:shield-check', title: '评价隐私统计', order: 10, authority: ['super'] },
      },
      {
        name: 'DroneFleetDashboard',
        path: '/drone-fleet-dashboard',
        component: () => import('#/views/DroneFleetDashboard/DroneDashboardWrapper.vue'),
        meta: {
          icon: 'lucide:drone',
          title: '首页',
          order: 1,
          authority: ['super'], // 只有super角色可以访问
        },
      },
      {
        name: 'Geofence',
        path: '/geofence',
        component: () => import('#/views/dashboard/geofence/index.vue'),
        meta: {
          icon: 'mdi:map-marker-radius',
          title: '地理围栏管理',
          order: 2,
          authority: ['super'], // 只有super角色可以访问
        },
      },
      {
        name: 'DroneRegistration',
        path: '/drone-registration',
        component: () => import('#/views/dashboard/drone-registration/index.vue'),
        meta: {
          icon: 'mdi:clipboard-text-outline',
          title: '无人机注册管理',
          order: 3,
          authority: ['super'], // 只有super角色可以访问
        },
      },
      {
        name: 'DroneStatus',
        path: '/drone-status',
        component: () => import('#/views/dashboard/drone-status/index.vue'),
        meta: {
          icon: 'lucide:activity-square',
          title: '无人机状态监控',
          order: 4,
          authority: ['super'], // 只有super角色可以访问
        },
      },
      {
        name: 'ImageTransferStatus',
        path: '/image-transfer-status',
        component: () => import('#/views/DroneFleetDashboard/components/ImageTransferStatus.vue'),
        meta: {
          icon: 'lucide:upload-cloud',
          title: '图像传输状态',
          order: 5,
          authority: ['super'], // 只有super角色可以访问
        },
      },
      {
        name: 'DroneFleetStatus',
        path: '/drone-fleet-status',
        component: () => import('#/views/DroneFleetDashboard/components/DroneFleetStatus.vue'),
        meta: {
          icon: 'lucide:package',
          title: '无人机机队状态',
          order: 6,
          authority: ['super'], // 只有super角色可以访问
        },
      },
      {
        name: 'TaskManagement',
        path: '/task-management',
        component: () => import('#/views/DroneFleetDashboard/components/TaskManagement.vue'),
        meta: {
          icon: 'lucide:list-todo',
          title: '任务分配管理',
          order: 7,
          authority: ['super'], // 只有super角色可以访问
        },
      },
      {
        name: 'DeliveryImageManagement',
        path: '/deliveryorders',
        component: () => import('#/views/deliveryorders/deliveryorders.vue'),
        meta: {
          icon: 'mdi:image',
          title: '送达图片管理台',
          order: 8,
          authority: ['super'], // 只有super角色可以访问
        },
      },
      {
        name: 'AdminChat',
        path: '/admin-chat',
        component: () => import('#/views/dashboard/admin-chat/index.vue'),
        meta: {
          icon: 'lucide:message-circle',
          title: '管理员聊天',
          order: 9,
          authority: ['super'], // 只有super角色可以访问
        },
      },
    ],
  },
];

export default routes;
