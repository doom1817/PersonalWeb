---
title: "中小型山地水库运行管理系统（ROMS）"
summary: "基于 Java 21 + Spring Boot 3.4 七模块 DDD 后端与 Vue 3 工作台构建的水库运行管理系统，重点实践领域规则解耦、时间衰减加权趋势拟合、防幻觉 AI 问答校验与高可靠持久化边界。"
date: 2026-06-01
year: 2026
projectType: "Web Application"
status: "In Progress"
role: "Full-stack Developer"
featured: true
weight: 1
cover: "cover.svg"
heroDiagram: "/diagrams/reservoir-management-system/architecture.html"
heroDiagramTitle: "FIG. 01 — 中小型山地水库运行管理系统（ROMS）DDD 架构"
heroDiagramHeight: 580
heroDiagramCaption: "基于 doom1817/ROMS（bc84f8f）真实源码循证生成：支持拖拽平移、滚轮缩放、点击节点查看对应源码行号，右上角可切换全屏视图。"
technologies:
  - Java 21
  - Spring Boot 3.4
  - Vue 3
  - MyBatis-Plus
  - MySQL
  - Element Plus
  - ECharts
links:
  repository: "https://github.com/doom1817/ROMS"
  demo: ""
  article: ""
---

## 一、架构设计思路

项目采用前后端分离设计，后端拆分为 **7 个 Maven DDD 模块**（`types`、`api`、`domain`、`infrastructure`、`application`、`trigger`、`app`），核心目标是将业务规则、流程编排与底层存储/外部网关硬隔离：

- **依赖反转与纯领域隔离**：`reservoir-domain` 不引入 Spring、Web 或 ORM 依赖，仓储与外部 AI 能力仅在领域层声明端口接口（如 `IMonitorDataRepository`、`ChatCompletionGateway`、`IFileStorage`），由 `reservoir-infrastructure` 实现。核心算法与规则（阈值判警、水位趋势拟合、AI 数值核验、隐患状态机）均可脱离容器直接做纯单元测试。
- **事务边界与横切关注点分离**：`reservoir-application` 负责用例编排与 `@Transactional` 事务边界——例如监测数据录入与预警重算、预警/巡检转隐患均在同一事务内保证原子性；而 `@OperationLog` 审计切面处于事务外层，避免审计失败回滚主业务或把未提交的异常写进日志。
- **外部能力故障隔离**：AI 报告与问答定位为辅助能力，`HttpChatCompletionGateway` 对未配置 Key、超时或接口异常一律吞错返回 `null`，由应用层自动降级为本地模板报告或兜底提示，防止外部大模型抖动拖垮核心接口。

---

## 二、关键技术实现

### 1. 二级水位判警与冷却折叠
- **纯领域判定（`WarningRule`）**：同时兼容单级阈值与二级水位阈值（警戒水位 → 一般预警，保证水位 → 严重预警），并与雨量阈值独立并行判定。
- **持续越限防刷屏**：应用层在 `reservoir.warning.cooldown-hours`（默认 6 小时）冷却窗口内，对同水库、同类型的未处理预警自动折叠并累加 `triggerCount`，避免高频监测上报刷爆预警列表。

### 2. 时间衰减加权拟合的水位趋势外推
- **算法实现（`TrendDomainService`）**：不依赖等间隔插值，以距当前时刻的小时数 `x` 为自变量、指数衰减 `w = exp(-x / τ)` 为权重，对近 24 小时观测点做加权二次拟合，外推未来 6 小时（`x = -T`）水位并与警戒水位比对。
- **退化与边界保护**：当样本曲率不显著或矩阵接近奇异时，自动退化为加权线性拟合（`LINEAR_FALLBACK`）；样本不足、时间断层超阈值或拟合优度 `R²` 不达标时返回明确原因码，不输出 `0` 或脏估算值。

### 3. 防幻觉的循证 AI 问答（Function Calling + Grounding）
- **受限只读取数**：后端暴露 7 个只读业务查询函数供大模型通过 Function Calling 调取实时事实数据，不向模型开放写权限。
- **数值出处硬校验（`AnswerGrounding`）**：水利数据中“答错数字”比“答不上来”更危险。系统在输出前先通过正则剔除年月日/时分秒等日历数字，再将回答中剩余全部数值按 `BigDecimal` 数值相等（如 `12.30 == 12.3`）逐一与函数返回的事实池比对；若存在无出处数值或未调函数却凭空给出数字，直接拦截并替换为兜底提示。

### 4. 鉴权、数据隔离与并发控制
- **持久化令牌与上下文清理**：登录态采用 `Authorization: Bearer <token>` 并持久化于 MySQL `sys_user_token` 表，服务重启不丢会话，角色变更/停用/重置密码时即时吊销；`AuthInterceptor` 在 `afterCompletion` 强制调用 `CurrentUser.clear()`，防止 Tomcat 线程池复用导致 `ThreadLocal` 身份串号。
- **三岗 RBAC 与行级隔离**：`RoleInterceptor` 配合 `@RequireRoles` 实现接口级鉴权；巡检员（`INSPECTOR`）的查询与提交强制绑定登录上下文身份，访问他人记录按 `404` 返回以防越权探测。
- **并发与附件安全**：核心四表通过 MyBatis-Plus `OptimisticLockerInnerInterceptor` + `@Version` 实现端到端乐观锁（版本冲突返回 `409`），列表与统计查询统一过滤逻辑作废记录；附件经 `LocalFileStorage` 以 UUID 重命名落盘防路径穿越，并在 `WebMvcConfig` 单独放行 `/uploads/**` 静态映射供 `<img>` 直接加载。

### 5. 前端工程化与交互细节
- **构建拆包（`vite.config.js`）**：基于 Vite 6 的 `manualChunks` 将 `echarts`、`zrender`、`element-plus`、`@element-plus/icons-vue` 与 `vue / pinia / axios` 独立拆包，利用浏览器长效缓存降低主包更新成本。
- **双模式响应拦截（`request.js`）**：Axios 拦截器统一解包业务 JSON 并处理 `401` 会话失效，同时兼容 CSV 模板/导出接口返回的 `Blob` 流，在 `Blob` 报错时反解内部 JSON 错误信息（如超行数限制提示）。

---

## 三、涉及技术栈

| 维度 | 采用技术 | 用途说明 |
| :--- | :--- | :--- |
| **后端框架** | Java 21 · Spring Boot 3.4.5 · SpringDoc OpenAPI 2.8.14 | 多模块 DDD 工程、Web MVC 拦截器链、切面审计、定时任务与接口文档 |
| **持久层与数据** | MySQL · MyBatis-Plus 3.5.12 | 业务数据与登录令牌存储、分页与 `@Version` 乐观锁插件 |
| **AI 接入** | Spring `RestClient` · OpenAI 兼容协议 · Function Calling | 异步/超时可控的大模型网关、7 函数只读取数与本地自动降级 |
| **前端与可视化** | Vue 3.5 · Vite 6 · Pinia · Vue Router · Element Plus · ECharts 5.5 · Axios | 角色驱动工作台、监测趋势图表、中文归类 CSV 模板导入导出 |
| **测试与验证** | JUnit 单元测试 · Python 趋势验证脚本（`test/`） | 领域算法独立单测、拟合外推场景样本生成与指标核验 |
