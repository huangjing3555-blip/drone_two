# 团队协作规范

本次由项目维护者本人使用两个账号模拟成员职责，不将账号数等同于真实参与人数。

| 账号 | 分工 | 交付模块 |
| --- | --- | --- |
| huangjing3555-blip | 成员A，维护与文档质量 | scripts/check-doc-links.mjs，本地Markdown链接检查 |
| SY12355555 | 成员B，测试结果工具 | scripts/summarize-test-results.py，Surefire与JaCoCo统计汇总 |

## 分支策略

- master：稳定发布分支，接收dev的发布PR。
- dev：集成分支，接收已验证和审查的feature分支。
- feature/*：每个模块独立开发，不直接在共享分支修改业务代码。
- 本次已有PR #1是建立协作流程前的功能基线；后续提交遵循feature → dev → master。

## 提交频率

每完成一个可验证功能点提交一次；工作结束前推送已通过检查的提交。功能、文档与修复分别使用feat、docs、fix等明确前缀。避免无说明的update和批量混合无关文件。

## 代码审查

提交PR时说明功能、输入输出、验证命令及影响范围。由另一个账号检查差异、运行结果和文档一致性。新修改须再次核对；有未解决冲突或验证失败时不得合并。审查不得以删除断言替代修复。

## 合并与冲突

合并前同步dev，使用merge commit保留分支轨迹。共享分支禁止强推。冲突时阅读双方意图，手工合并内容，检查冲突标记已经移除，重新验证后提交。演示冲突限于docs/collaboration-exercise.md，不引入业务故障。

## 文件与证据

不提交私钥、登录凭据、数据库运行文件、node_modules和target产物。原始截图与运行记录留在实验交付目录，PR只记录可复现命令与结果。

## 工具运行

在仓库根目录运行：

```powershell
node scripts/check-doc-links.mjs
python scripts/summarize-test-results.py
```

第二条命令需要先运行scripts/test-privacy.ps1生成测试报告；汇总工具不代替测试执行。
