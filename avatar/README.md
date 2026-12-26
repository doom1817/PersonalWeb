# Avatar · 分院帽档案监视窗与冥想盆（Sorting Hat & Pensieve）

本目录用于记录站内互动小搭档（**分院帽 · Sorting Hat**）的设计说明、扩展钩子与后续可选模型挂载：

- **默认形态（Swiss Native 分院帽）**：
  - 黑白 + 瑞士红几何矢量分院帽，搭载 `anime.js` 弹簧物理动作、说话帽檐口型联动、眼动追踪、空闲小动作与 30 秒打瞌睡、可拖拽吸附左右屏幕边缘；
  - **冥想盆（Pensieve）**：构建时由 [pensieve-index.html](../site/layouts/_partials/pensieve-index.html) 自动导出全站项目/日志的标题、摘要、标签、章节与正文索引，驱动**零幻觉本地检索对话面板（`ASK`）**与**海量自动衍生台词**；
  - **活点地图（Marauder's Map）**：提供当前页章节坐标 + 全站传送门（`MAP`），展开/收起时触发“我庄严宣誓我不怀好意 / 恶作剧完毕”彩蛋；
  - **自定义专属台词**：在任意项目或日志的 Frontmatter 中添加 `hatLines: ["..."]` 即可为其指定优先台词。
- **核心源码位置**：
  - 模板：`site/layouts/_partials/companion.html`、`site/layouts/_partials/pensieve-index.html`
  - 样式：`site/assets/css/07-companion.css`
  - 脚本：`site/assets/js/companion.js` 与 `site/assets/js/hat/`（`pensieve.js`、`lines.js`、`motion.js`、`panel.js`）

## 阶段 2 · AstrBot 检索增强接入约定

当前面板默认运行**本地冥想盆检索（零服务器依赖、零幻觉）**。后续接入独立部署的 AstrBot 时：
1. 前端只需配置同源接口 `/api/hat-chat`（或调用 `window.KDOOM_HAT.setRemoteEndpoint('/api/hat-chat')`）；
2. 前端会先把本地检索出的候选档案列表发给服务端，大模型仅基于候选整理自然语言总结，前端强制校验所有返回链接必须在候选白名单内；服务端故障时自动无感退回本地检索；
3. **严禁**在前端 JS/HTML 中硬编码服务器 IP、裸端口或 API Key，全部由 Nginx 反向代理注入鉴权并配置 `limit_req` 限流。
