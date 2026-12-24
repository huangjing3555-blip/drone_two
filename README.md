# 灵枢卫航——无人机物流语义智能安全中枢系统

面向无人机物流场景，围绕用户、飞手和管理员三类角色组织配送管理，连接任务分配、飞行状态监控、配送跟踪和服务评价。项目结合告警语义辅助与同态评价统计，支持业务协同和评价隐私保护。

仓库：<https://github.com/huangjing3555-blip/drone_two>

## 业务功能

| 角色 | 主要功能 |
| --- | --- |
| 管理员 | 设备管理、任务分配、机队看板、地理围栏、告警查看与语义辅助、评价统计 |
| 飞手 | 任务接单、设备状态查看、配送执行、飞行记录与通信 |
| 用户 | 配送进度跟踪、历史配送查询、消息通知、服务评价 |

核心流程：管理员分配任务 → 飞手接单与配送 → 用户跟踪进度 → 配送完成 → 提交隐私评价 → 批次汇总统计。

## 技术架构

```mermaid
flowchart TD
    U[用户端] --> F[Vue 3 / TypeScript 前端]
    P[飞手工作台] --> F
    A[管理员端] --> F
    F -->|REST API| B[Spring Boot 业务服务]
    B -->|WebSocket 状态推送| F
    B --> D[(PostgreSQL)]
    V[无人机 / 模拟器] --> M[MQTT 消息服务]
    M --> B
    F --> C[Web Worker 本地评分加密]
    C -->|评分密文| B
```

- 前端：Vue 3、TypeScript、Vue Vben Admin、Ant Design Vue。
- 后端：Spring Boot 3.2.3、Spring Data JPA。
- 数据与通信：PostgreSQL、MQTT、WebSocket。
- 身份与权限：JWT 身份认证与角色授权。
- 隐私评价：Paillier 加法同态加密、浏览器 Web Crypto 与 Web Worker。

## 同态评价模块

用户在浏览器中加密配送速度和服务质量评分；服务端校验提交、维护评价批次并聚合密文。批次关闭且人数达到门槛后，管理员在浏览器中导入对应私钥，解密汇总结果并计算均分。私钥保留在本地，不上传到服务端。

示例：三名用户提交5、4、3星评分，聚合后得到平均4星。详细操作和部署配置见[同态加密模块说明](同态加密模块说明.md)。本项目应用已有的Paillier算法实现业务统计，不将其表述为新密码算法。

## 目录结构

```text
backend/                         Spring Boot 后端
  src/main/java/com/huang/backend/privacy/  同态评价业务模块
  src/main/resources/db/migration/          数据库迁移
  src/test/java/com/huang/backend/privacy/  模块测试
vue-vben-admin/                  前端工作区
  apps/web-antd/src/privacy/     浏览器加密与 Worker
  apps/web-antd/src/views/       三端业务页面
simulator/                       无人机模拟器
scripts/                         启动、测试与数据库检查脚本
```

## 环境准备

- JDK 17或兼容版本，配置 `JAVA_HOME`；后端提供 Maven Wrapper。
- Node.js 22 LTS，pnpm 10.10.0（以 `vue-vben-admin/package.json` 为准）。
- PostgreSQL，以及业务所需的 MQTT 服务和地图配置。
- 根据本地环境配置数据库、消息服务及第三方接口。运行凭据保存在本机环境配置中，不提交到仓库。

已有数据库使用前先备份；同态模块使用V5、V6迁移，需核对迁移编号和历史记录。不要修改已经执行过的迁移文件。

## 本地运行

在仓库根目录启动包含同态评价的本地后端：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-privacy-backend.ps1
```

在另一终端启动前端：

```powershell
cd vue-vben-admin
corepack pnpm install
$env:PRIVACY_LOCAL_DEMO='true'
$env:VITE_API_URL='http://127.0.0.1:8080'
$env:VITE_GLOB_API_URL='/api'
corepack pnpm -F @vben/web-antd dev
```

按终端提示打开前端地址，默认配置为 `http://localhost:5666`。`privacy-local` 用于本机回环HTTP演示；网络部署使用HTTPS与 `privacy-tls` 配置，详见模块说明。

若安装依赖时提示锁文件与配置不一致，先核对项目要求的pnpm版本及工作区配置，再处理依赖问题，不把无关的依赖升级混入功能提交。

## 测试与覆盖率

在仓库根目录执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\test-privacy.ps1
```

脚本先执行JavaScript测试并生成公钥测试夹具，再运行Java模块测试。无需启动完整系统或连接生产数据库；Java测试使用测试配置与H2。

2026年11月16日保存的完整模块测试记录：

| 范围 | 结果 |
| --- | --- |
| JavaScript | 5项测试通过 |
| Java | 22项测试通过，0失败、0错误 |
| Java同态评价模块行覆盖率 | 128/134，约95.52% |

以上为该模块的历史验证结果，不代表整个系统的代码覆盖率。实际修改后的结果以本次运行报告为准。

- JaCoCo报告：`backend/target/privacy-tests/site/jacoco/index.html`
- Surefire报告：`backend/target/privacy-tests/surefire-reports/`
- 历史说明：[测试记录](测试记录.md)

## 协作方式

使用功能分支开发，通过Pull Request提交变更和说明，审查后合并。提交前检查差异，运行与变更相关的测试；不提交依赖目录、构建产物、运行数据库或私钥。

本次课程协作由同一人使用两个GitHub账号模拟不同职责，实际贡献和审查记录以仓库中的提交与PR为准。

## 项目来源与署名

本仓库在既有无人机管理系统基础上扩展物流业务及同态评价模块。保留原项目声明：项目名称SISH-UL；作者Jing Huang、Yixiang Shen、Wei Tang、Donghong Cai；单位暨南大学网络空间安全学院。前端基于Vue Vben Admin，第三方组件保留其原有许可证与署名。

## 后续优化

进一步优化批量评价处理效率、状态展示和三端交互体验。

原版本的详细说明保存在[原始README](docs/README-original.md)，其中名称、地址和配置请结合当前代码核对。
