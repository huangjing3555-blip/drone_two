package com.huang.backend.config;

import com.huang.backend.model.*;
import com.huang.backend.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionCodeRepository permissionCodeRepository;
    private final MenuRepository menuRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (roleRepository.count() > 0) {
            log.info("数据库已经初始化，跳过初始化步骤");
            return;
        }
        
        log.info("开始初始化数据...");
        
        // 初始化角色
        Role superRole = createRole("super", "超级管理员");
        Role adminRole = createRole("admin", "管理员");
        Role userRole = createRole("user", "普通用户");
        
        // 初始化权限码
        // Super角色权限码
        PermissionCode ac100100 = createPermissionCode("AC_100100", "Super系统管理权限");
        PermissionCode ac100110 = createPermissionCode("AC_100110", "Super用户角色管理权限");
        PermissionCode ac100120 = createPermissionCode("AC_100120", "Super无人机地理围栏管理权限");
        PermissionCode ac100130 = createPermissionCode("AC_100130", "Super任务日志管理权限");
        PermissionCode ac100140 = createPermissionCode("AC_100140", "Super紧急控制权限");
        PermissionCode ac100150 = createPermissionCode("AC_100150", "Super数据分析权限");
        PermissionCode ac100160 = createPermissionCode("AC_100160", "Super备份恢复权限");
        
        // Admin角色权限码
        PermissionCode ac100010 = createPermissionCode("AC_100010", "Admin任务管理权限");
        PermissionCode ac100020 = createPermissionCode("AC_100020", "Admin无人机控制权限");
        PermissionCode ac100030 = createPermissionCode("AC_100030", "Admin飞行记录权限");
        
        // User角色权限码
        PermissionCode ac1000001 = createPermissionCode("AC_1000001", "User基础查看权限");
        PermissionCode ac1000002 = createPermissionCode("AC_1000002", "User服务访问权限");
        
        // 给角色分配权限码
        // Super角色拥有所有权限
        superRole.getPermissionCodes().addAll(Set.of(
            ac100100, ac100110, ac100120, ac100130, ac100140, ac100150, ac100160,
            ac100010, ac100020, ac100030, ac1000001, ac1000002
        ));
        // Admin角色拥有管理权限
        adminRole.getPermissionCodes().addAll(Set.of(ac100010, ac100020, ac100030));
        // User角色拥有基础权限
        userRole.getPermissionCodes().addAll(Set.of(ac1000001, ac1000002));
        
        roleRepository.saveAll(List.of(superRole, adminRole, userRole));
        
        // 初始化用户
        User vbenUser = createUser("vben", "123456", "Vben", null, superRole);
        User adminUser = createUser("admin", "123456", "Admin", "/pilot/task-management", adminRole);
        User jackUser = createUser("jack", "123456", "Jack", "/user/homepage", userRole);
        
        userRepository.saveAll(List.of(vbenUser, adminUser, jackUser));
        
        // 初始化菜单
        initializeMenus(vbenUser, adminUser, jackUser, superRole, adminRole, userRole);
        
        log.info("数据初始化完成");
    }
    
    private Role createRole(String code, String name) {
        return roleRepository.save(Role.builder()
                .roleCode(code)
                .roleName(name)
                .description(name + "角色")
                .status(1)
                .permissionCodes(new HashSet<>())
                .menus(new HashSet<>())
                .build());
    }
    
    private PermissionCode createPermissionCode(String code, String description) {
        return permissionCodeRepository.save(PermissionCode.builder()
                .code(code)
                .description(description)
                .build());
    }
    
    private User createUser(String username, String password, String realName, String homePath, Role role) {
        User user = User.builder()
                .username(username)
                .password(passwordEncoder.encode(password))
                .realName(realName)
                .homePath(homePath)
                .status(1)
                .roles(new HashSet<>(Collections.singletonList(role)))
                .build();
        return userRepository.save(user);
    }
    
    private void initializeMenus(User vbenUser, User adminUser, User jackUser, 
                                 Role superRole, Role adminRole, Role userRole) {
        // Dashboard菜单
        Menu dashboardMenu = createMenu(null, "catalog", "Dashboard", "/dashboard", null, "/analytics", null, 1, -1);
        
        Menu analyticsMenu = createMenu(dashboardMenu.getId(), "menu", "Analytics", "/analytics", 
                "/dashboard/analytics/index", null, null, 1, 0);
        createMenuMeta(analyticsMenu, "page.dashboard.analytics", "carbon:analytics", true, 0);
        
        Menu workspaceMenu = createMenu(dashboardMenu.getId(), "menu", "Workspace", "/workspace", 
                "/dashboard/workspace/index", null, null, 1, 1);
        createMenuMeta(workspaceMenu, "page.dashboard.workspace", "carbon:workspace", false, 1);
        
        // Demos菜单
        Menu demosMenu = createMenu(null, "catalog", "Demos", "/demos", null, "/demos/access", null, 1, 1000);
        createMenuMeta(demosMenu, "demos.title", "ic:baseline-view-in-ar", true, 1000);
        
        Menu accessDemosMenu = createMenu(demosMenu.getId(), "catalog", "AccessDemos", "/demosaccess", null, 
                "/demos/access/page-control", null, 1, 0);
        createMenuMeta(accessDemosMenu, "demos.access.backendPermissions", "mdi:cloud-key-outline", false, 0);
        
        Menu pageControlMenu = createMenu(accessDemosMenu.getId(), "menu", "AccessPageControlDemo", 
                "/demos/access/page-control", "/demos/access/index", null, null, 1, 0);
        createMenuMeta(pageControlMenu, "demos.access.pageAccess", "mdi:page-previous-outline", false, 0);
        
        Menu buttonControlMenu = createMenu(accessDemosMenu.getId(), "menu", "AccessButtonControlDemo", 
                "/demos/access/button-control", "/demos/access/button-control", null, null, 1, 1);
        createMenuMeta(buttonControlMenu, "demos.access.buttonControl", "mdi:button-cursor", false, 1);
        
        Menu menuVisible403Menu = createMenu(accessDemosMenu.getId(), "menu", "AccessMenuVisible403Demo", 
                "/demos/access/menu-visible-403", "/demos/access/menu-visible-403", null, null, 1, 2);
        MenuMeta menuVisible403Meta = createMenuMeta(menuVisible403Menu, "demos.access.menuVisible403", "mdi:button-cursor", false, 2);
        menuVisible403Meta.setAuthority("[\"no-body\"]");
        menuVisible403Meta.setMenuVisibleWithForbidden(true);
        
        // 角色特定的菜单
        Menu superVisibleMenu = createMenu(accessDemosMenu.getId(), "menu", "AccessSuperVisibleDemo", 
                "/demos/access/super-visible", "/demos/access/super-visible", null, null, 1, 3);
        createMenuMeta(superVisibleMenu, "demos.access.superVisible", "mdi:button-cursor", false, 3);
        
        Menu adminVisibleMenu = createMenu(accessDemosMenu.getId(), "menu", "AccessAdminVisibleDemo", 
                "/demos/access/admin-visible", "/demos/access/admin-visible", null, null, 1, 3);
        createMenuMeta(adminVisibleMenu, "demos.access.adminVisible", "mdi:button-cursor", false, 3);
        
        Menu userVisibleMenu = createMenu(accessDemosMenu.getId(), "menu", "AccessUserVisibleDemo", 
                "/demos/access/user-visible", "/demos/access/user-visible", null, null, 1, 3);
        createMenuMeta(userVisibleMenu, "demos.access.userVisible", "mdi:button-cursor", false, 3);
        
        // 飞手菜单
        Menu pilotMenu = createMenu(null, "catalog", "PilotDashboard", "/pilot", null, "/pilot/task-management", null, 1, -2);
        createMenuMeta(pilotMenu, "飞手工作台", "lucide:drone", true, -2);
        
        Menu pilotTaskMenu = createMenu(pilotMenu.getId(), "menu", "PilotTaskManagement", "/pilot/task-management", 
                "/pilot/TaskManagement", null, null, 1, 1);
        createMenuMeta(pilotTaskMenu, "任务管理", "lucide:list-todo", false, 1);
        
        Menu pilotDroneMenu = createMenu(pilotMenu.getId(), "menu", "PilotDroneStatus", "/pilot/drone-status", 
                "/pilot/DroneStatus", null, null, 1, 2);
        createMenuMeta(pilotDroneMenu, "无人机状态", "lucide:activity", false, 2);
        
        Menu pilotRecordsMenu = createMenu(pilotMenu.getId(), "menu", "PilotFlightRecords", "/pilot/flight-records", 
                "/pilot/FlightRecords", null, null, 1, 3);
        createMenuMeta(pilotRecordsMenu, "飞行记录", "lucide:history", false, 3);
        
        Menu pilotPlanMenu = createMenu(pilotMenu.getId(), "menu", "PilotFlightPlan", "/pilot/flight-plan", 
                "/pilot/FlightPlan", null, null, 1, 4);
        createMenuMeta(pilotPlanMenu, "飞行计划", "lucide:map", false, 4);
        
        Menu pilotCommMenu = createMenu(pilotMenu.getId(), "menu", "PilotCommunication", "/pilot/communication", 
                "/pilot/Communication", null, null, 1, 5);
        createMenuMeta(pilotCommMenu, "实时通信", "lucide:message-circle", false, 5);
        
        Menu pilotProfileMenu = createMenu(pilotMenu.getId(), "menu", "PilotProfile", "/pilot/profile", 
                "/pilot/Profile", null, null, 1, 6);
        createMenuMeta(pilotProfileMenu, "个人中心", "lucide:user", false, 6);
        
        // 用户菜单
        Menu userMenu = createMenu(null, "catalog", "UserDashboard", "/user", null, "/user/homepage", null, 1, -3);
        createMenuMeta(userMenu, "用户中心", "lucide:user", true, -3);
        
        Menu userHomepageMenu = createMenu(userMenu.getId(), "menu", "UserHomepage", "/user/homepage", 
                "/user/Homepage", null, null, 1, 1);
        createMenuMeta(userHomepageMenu, "用户主页", "lucide:home", false, 1);
        
        Menu userServiceMenu = createMenu(userMenu.getId(), "menu", "UserService", "/user/service", 
                "/user/Service", null, null, 1, 2);
        createMenuMeta(userServiceMenu, "在线客服", "lucide:headphones", false, 2);
        
        // 为角色分配菜单
        // Super角色拥有所有菜单权限
        superRole.getMenus().addAll(Set.of(
            dashboardMenu, analyticsMenu, workspaceMenu, demosMenu, 
            accessDemosMenu, pageControlMenu, buttonControlMenu, menuVisible403Menu, superVisibleMenu,
            pilotMenu, pilotTaskMenu, pilotDroneMenu, pilotRecordsMenu, pilotPlanMenu, pilotCommMenu, pilotProfileMenu,
            userMenu, userHomepageMenu, userServiceMenu
        ));
        
        adminRole.getMenus().addAll(Set.of(pilotMenu, pilotTaskMenu, pilotDroneMenu, pilotRecordsMenu, 
                pilotPlanMenu, pilotCommMenu, pilotProfileMenu));
        
        userRole.getMenus().addAll(Set.of(userMenu, userHomepageMenu, userServiceMenu));
        
        roleRepository.saveAll(List.of(superRole, adminRole, userRole));
    }
    
    private Menu createMenu(Long parentId, String type, String name, String path, 
                           String component, String redirect, String authCode, Integer status, Integer order) {
        Menu menu = Menu.builder()
                .parentId(parentId != null ? parentId : 0L)
                .type(type)
                .name(name)
                .path(path)
                .component(component)
                .redirect(redirect)
                .authCode(authCode)
                .status(status)
                .build();
        
        return menuRepository.save(menu);
    }
    
    private MenuMeta createMenuMeta(Menu menu, String title, String icon, Boolean affixTab, Integer orderNum) {
        MenuMeta meta = MenuMeta.builder()
                .menu(menu)
                .title(title)
                .icon(icon)
                .affixTab(affixTab)
                .keepAlive(true)
                .hidden(false)
                .orderNum(orderNum)
                .build();
        
        menu.setMeta(meta);
        menuRepository.save(menu);
        return meta;
    }
} 