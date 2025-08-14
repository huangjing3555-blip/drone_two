import { defineOverridesPreferences } from '@vben/preferences';

/**
 * @description 项目配置文件
 * 只需要覆盖项目中的一部分配置，不需要的配置不用覆盖，会自动使用默认配置
 * !!! 更改配置后请清空缓存，否则可能不生效
 */
export const overridesPreferences = defineOverridesPreferences({
  // overrides
  app: {
    name: '无人机物流管理系统',
    defaultHomePath: '/auth/login',
  },
  logo: {
    enable: true,
    source: '/drone-icon.svg', // 使用无人机图标
  },
  copyright: {
    companyName: 'Drone9 Team',
    companySiteLink: 'https://github.com/drone9',
    date: '2024',
    enable: true,
    icp: '',
    icpLink: '',
    settingShow: true,
  },
  // 统一主题配置，确保所有角色使用相同的样式
  theme: {
    builtinType: 'default',
    colorPrimary: 'hsl(212 100% 45%)', // 统一的主题色
    colorSuccess: 'hsl(144 57% 58%)',
    colorWarning: 'hsl(42 84% 61%)',
    colorDestructive: 'hsl(348 100% 61%)',
    mode: 'light', // 统一使用浅色主题
    radius: '0.5',
    semiDarkHeader: false,
    semiDarkSidebar: false,
  },
  // 统一导航配置
  navigation: {
    accordion: true,
    split: true,
    styleType: 'rounded', // 统一使用圆润风格
  },
  // 统一侧边栏配置
  sidebar: {
    autoActivateChild: false,
    collapsed: false,
    collapsedButton: true,
    collapsedShowTitle: false,
    enable: true,
    expandOnHover: true,
    extraCollapse: false,
    fixedButton: true,
    hidden: false,
    width: 224,
  },
  // 统一标签页配置
  tabbar: {
    draggable: true,
    enable: true,
    height: 38,
    keepAlive: true,
    maxCount: 0,
    middleClickToClose: false,
    persist: true,
    showIcon: true,
    showMaximize: true,
    showMore: true,
    styleType: 'chrome', // 统一使用chrome风格
    wheelable: true,
  },
});
