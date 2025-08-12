import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:drone',
      order: -2,
      title: '飞手工作台',
      authority: ['admin'], // 只有admin角色可以访问
    },
    name: 'PilotDashboard',
    path: '/pilot',
    redirect: '/pilot/task-management',
    children: [
      {
        name: 'PilotTaskManagement',
        path: '/pilot/task-management',
        component: () => import('#/views/pilot/TaskManagement.vue'),
        meta: {
          icon: 'lucide:list-todo',
          title: '任务管理',
          order: 1,
          authority: ['admin'],
        },
      },
      {
        name: 'PilotDroneStatus',
        path: '/pilot/drone-status',
        component: () => import('#/views/pilot/DroneStatus.vue'),
        meta: {
          icon: 'lucide:activity',
          title: '无人机状态',
          order: 2,
          authority: ['admin'],
        },
      },
      {
        name: 'PilotFlightRecords',
        path: '/pilot/flight-records',
        component: () => import('#/views/pilot/FlightRecords.vue'),
        meta: {
          icon: 'lucide:history',
          title: '飞行记录',
          order: 3,
          authority: ['admin'],
        },
      },
      {
        name: 'PilotFlightPlan',
        path: '/pilot/flight-plan',
        component: () => import('#/views/pilot/FlightPlan.vue'),
        meta: {
          icon: 'lucide:map',
          title: '飞行计划',
          order: 4,
          authority: ['admin'],
        },
      },
      {
        name: 'PilotCommunication',
        path: '/pilot/communication',
        component: () => import('#/views/pilot/Communication.vue'),
        meta: {
          icon: 'lucide:message-circle',
          title: '实时通信',
          order: 5,
          authority: ['admin'],
        },
      },
      {
        name: 'PilotProfile',
        path: '/pilot/profile',
        component: () => import('#/views/pilot/Profile.vue'),
        meta: {
          icon: 'lucide:user',
          title: '个人中心',
          order: 6,
          authority: ['admin'],
        },
      },
    ],
  },
];

export default routes;
