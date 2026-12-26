# Avatar · 档案监视窗与互动小搭档

本目录用于记录与扩展站内互动小搭档（**Swiss Companion / Archive Monitor**）相关设计、资源与可选模型挂载：

- **默认形态（Swiss Native）**：采用零依赖黑白 + 瑞士红矢量互动角色，嵌入带 `1px` 细边框的「档案监视窗（Archive Monitor）」与等宽字体打字机台词气泡，支持视线追踪、明暗主题表情联动、分页面/分时段上下文台词与折叠收纳（实现位于 `site/layouts/_partials/companion.html`、`site/assets/css/` 与 `site/assets/js/`）。
- **`models/` & `widget/`（后续可选扩展）**：如需进一步替换或叠加 Live2D / VRM 模型，或接入 AI 对话抽屉，可按懒加载方式放于此目录。

## 安全接入约定

- 未来如需接入外部对话服务（如独立部署的 AstrBot OpenAPI），前端代码**只请求同源相对路径** `/api/avatar-chat`，由 Nginx 反向代理并在服务端注入鉴权与限流。
- **严禁**在任何前端 JS/HTML 中硬编码服务器 IP、裸端口或 API Key。
