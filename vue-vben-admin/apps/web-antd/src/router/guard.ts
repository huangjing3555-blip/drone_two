import type { Router } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import { useAccessStore, useUserStore } from '@vben/stores';
import { startProgress, stopProgress } from '@vben/utils';

import { accessRoutes, coreRouteNames } from '#/router/routes';
import { useAuthStore } from '#/store';

import { generateAccess } from './access';

/**
 * 通用守卫配置
 * @param router
 */
function setupCommonGuard(router: Router) {
  // 记录已经加载的页面
  const loadedPaths = new Set<string>();

  router.beforeEach((to) => {
    to.meta.loaded = loadedPaths.has(to.path);

    // 页面加载进度条
    if (!to.meta.loaded && preferences.transition.progress) {
      startProgress();
    }
    return true;
  });

  router.afterEach((to) => {
    // 记录页面是否加载,如果已经加载，后续的页面切换动画等效果不在重复执行

    loadedPaths.add(to.path);

    // 关闭页面加载进度条
    if (preferences.transition.progress) {
      stopProgress();
    }
  });
}

/**
 * 权限访问守卫配置
 * @param router
 */
function setupAccessGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    const accessStore = useAccessStore();
    const userStore = useUserStore();
    const authStore = useAuthStore();

    // 如果正在访问登录页面，直接允许访问
    if (to.path === LOGIN_PATH) {
      return true;
    }

    // // 如果访问的是根路径且没有token，直接重定向到登录页面
    // if (to.path === '/' && !accessStore.accessToken) {
    //   return {
    //     path: LOGIN_PATH,
    //     replace: true,
    //   };
    // }

    // 基本路由，这些路由不需要进入权限拦截
    if (coreRouteNames.includes(to.name as string)) {
      // 如果用户已登录且访问登录页面，则重定向到相应的首页
      if (to.path === LOGIN_PATH && accessStore.accessToken) {
        const redirectPath = (to.query?.redirect as string) ||
          ((userStore.userInfo?.roles?.includes('super') ?? false) 
            ? '/drone-fleet-dashboard' 
            : (userStore.userInfo?.roles?.includes('admin') ?? false)
            ? '/pilot/task-management'
            : (userStore.userInfo?.roles?.includes('user') ?? false)
            ? '/user/homepage'
            : (userStore.userInfo?.homePath || preferences.app.defaultHomePath));
        return decodeURIComponent(redirectPath);
      }
      return true;
    }

    // accessToken 检查
    if (!accessStore.accessToken) {
      // 明确声明忽略权限访问权限，则可以访问
      if (to.meta.ignoreAccess) {
        return true;
      }


      // 没有访问权限，跳转登录页面
      return {
        path: LOGIN_PATH,
        // 如不需要，直接删除 query
        query:
          to.fullPath === preferences.app.defaultHomePath
            ? {}
            : { redirect: encodeURIComponent(to.fullPath) },
        // 携带当前跳转的页面，登录后重新跳转该页面
        replace: true,
      };
    }

    // 是否已经生成过动态路由
    if (accessStore.isAccessChecked) {
      return true;
    }

    try {
      // 生成路由表
      // 当前登录用户拥有的角色标识列表
      const userInfo = userStore.userInfo || (await authStore.fetchUserInfo());
      
      // 如果没有用户信息，重定向到登录页面
      if (!userInfo) {
        accessStore.setAccessToken(null);
        return {
          path: LOGIN_PATH,
          replace: true,
        };
      }
      
      const userRoles = userInfo.roles ?? [];

      // 生成菜单和路由
      const { accessibleMenus, accessibleRoutes } = await generateAccess({
        roles: userRoles,
        router,
        // 则会在菜单中显示，但是访问会被重定向到403
        routes: accessRoutes,
      });

      // 保存菜单信息和路由信息
      accessStore.setAccessMenus(accessibleMenus);
      accessStore.setAccessRoutes(accessibleRoutes);
      accessStore.setIsAccessChecked(true);
      
      const redirectPath = (from.query.redirect ??
        (to.path === preferences.app.defaultHomePath
          ? ((userInfo.roles?.includes('super') ?? false) 
                ? '/drone-fleet-dashboard' 
                : (userInfo.roles?.includes('admin') ?? false)
                ? '/pilot/task-management'
                : (userInfo.roles?.includes('user') ?? false)
                ? '/user/homepage'
                : (userInfo.homePath || preferences.app.defaultHomePath))
          : to.fullPath)) as string;

      return {
        path: decodeURIComponent(redirectPath),
        replace: true,
      };
    } catch (error) {
      console.error('生成动态路由时出错:', error);
      // 如果生成路由失败，清除token并重定向到登录页面
      accessStore.setAccessToken(null);
      return {
        path: LOGIN_PATH,
        replace: true,
      };
    }
  });
}

/**
 * 项目守卫配置
 * @param router
 */
function createRouterGuard(router: Router) {
  /** 通用 */
  setupCommonGuard(router);
  /** 权限访问 */
  setupAccessGuard(router);
}

export { createRouterGuard };
