import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:user',
      order: -3,
      title: '用户中心',
      authority: ['user', 'admin'], // 允许 user 和 admin 角色访问
    },
    name: 'UserDashboard',
    path: '/user',
    redirect: '/user/homepage',
    children: [
      {
        name: 'UserHomepage',
        path: '/user/homepage',
        component: () => import('#/views/user/Homepage.vue'),
        meta: {
          icon: 'lucide:home',
          title: '用户主页',
          authority: ['user', 'admin'], // 允许 user 和 admin 角色访问
        },
      },
      {
        name: 'UserService',
        path: '/user/service',
        component: () => import('#/views/user/Service.vue'),
        meta: {
          icon: 'lucide:headphones',
          title: '在线客服',
          authority: ['user', 'admin'], // 允许 user 和 admin 角色访问
        },
      },
    ],
  },
];

export default routes;
