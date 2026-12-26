---
title: "Agent Toolkit & AstrBot Workflow"
summary: "基于 AstrBot（Docker）搭建的个人自动化助手与插件组合：覆盖每日新闻定时推送、随机美图工具调用、主动对话/TTS 以及 QQ 私有日记草稿流。"
date: 2026-03-10
year: 2026
projectType: "Tooling"
status: "In Progress"
role: "Developer"
featured: true
weight: 3
cover: "cover.jpg"
heroDiagram: "/diagrams/agent-toolkit/architecture.html"
heroDiagramTitle: "FIG. 01 — Agent Toolkit 与 AstrBot 安全协作架构"
heroDiagramHeight: 560
heroDiagramCaption: "交互式架构图：展示 QQ 私有日记草稿流、人工审阅发布与同源 Nginx 反代零 Key 暴露边界。"
technologies:
  - AstrBot
  - Docker
  - Python
  - Nginx
  - OpenAPI
links:
  repository: "https://github.com/AstrBotDevs/AstrBot"
  demo: ""
  article: ""
---

## 一、核心插件与作用

基于开源多平台 IM 机器人框架 **AstrBot（v4.30+）** 部署在独立容器内，按“只保留高价值、低依赖插件”的原则做了精简组合：

| 插件 | 核心作用 | 触发方式与配置要点 |
| :--- | :--- | :--- |
| **`daily_news`** | 每日资讯摘要定时推送 | 固定于每日 `22:30` 自动向指定会话推送当日新闻，免去手动刷资讯 |
| **`pixiv_yuki`** | 随机美图与插画检索 | 注册 `pixiv_random` / `pixiv_illust` 为 LLM Function Tool，支持自然语言对话按需调用 |
| **`proactive_chat`** | 主动消息、情绪表达与 TTS 语音 | 按人格与时间策略主动发起问候，接入语音合成（Edge-TTS / 腾讯云 TTS），并配置“偶尔附带美图”规则 |

> **插件取舍记录**：已移除与 `daily_news` 功能重叠的 `daily_ai_news`，以及因缺失 `boto3` 依赖导致容器启动阻塞的 `meme_manager`，保持核心实例轻快稳定。

---

## 二、如何使用

### 1. 日常 IM 对话与工具调用（QQ 端）
- **定时播报**：无需手动操作，每晚 `22:30` 自动接收 `daily_news` 汇总。
- **对话式调工具**：在 QQ 直接向助手发送自然语言指令（例如“发一张插画”或日常闲聊），主对话模型自动决定是否调用 `pixiv_yuki` 工具或触发 `proactive_chat` 情绪/语音反馈。
- **忙时辅助写日记（草稿流）**：平时没空打开电脑写博客时，直接把当天的学习进度或碎碎念发给机器人，由大模型按固定模板整理为带标准 YAML Frontmatter 且默认 `draft: true` 的 Markdown 草稿落盘至 `private/drafts/`；周末人工审阅确认无敏感信息后，移入 `site/content/journal/` 改 `draft: false` 即可随 Hugo 构建发布。

### 2. Docker 持久化运行与 OpenAPI 接入
- **数据挂载**：通过 Docker Compose 将宿主机数据目录挂载至容器内 `/AstrBot/data`，升级镜像版本（`VERSION=latest`）时配置、人格与插件数据均不丢失。
- **模型管理**：在 WebUI 内统一配置主对话模型、备用模型与向量模型；失效 Key 及时清理避免启动回退异常。
- **安全反代约定（面向公网网页端）**：AstrBot v4.18+ 原生提供 `POST /api/v1/chat` 接口。若后续在静态站接入极简网页助手抽屉，**严禁前端直连或写入 API Key**——统一通过同源 Nginx 反向代理 `/api/avatar-chat` 转发至本机回环端口，由服务端注入鉴权并配置 `limit_req` 单 IP 限流，同时防火墙收紧裸端口公网访问。
