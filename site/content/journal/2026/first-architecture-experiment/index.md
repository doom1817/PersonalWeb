---
title: "服务器与 AstrBot 基础设施整理记录"
date: 2026-12-15
summary: "完成腾讯云服务器磁盘清理、AstrBot 升级与插件精简，明确后续 Nginx 反向代理的安全边界。"
category: "Experiment"
draft: false
relatedProjects:
  - "agent-toolkit"
---

花了一晚把服务器上的基础环境重新梳理了一遍：

- 打通免密 SSH 与本地一键部署流程，后续更新静态站只需一条脚本命令；
- 将 AstrBot 升级至最新稳定版，移除了重复和卡依赖的冗余插件；
- 明确了安全底线：公网前端绝不携带任何 API Key，未来网页端互动一律走同源 Nginx 反向代理与限流。
