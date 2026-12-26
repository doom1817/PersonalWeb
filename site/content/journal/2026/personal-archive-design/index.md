---
title: "个人档案站设计规范定稿与 Phase 0/1 启动"
date: 2026-12-18
summary: "确定采用 Swiss Archive 瑞士红视觉方向、统一 KDOOM 署名，并落地首版原生 Hugo 架构与跨页平滑过渡。"
category: "Reflection"
draft: false
relatedProjects:
  - "reservoir-management-system"
---

经过几轮版式与配色对比，最终还是收敛到了更经得起时间考验的 **Swiss Archive（经典瑞士红档案风）**。

## 这次定稿的三个关键取舍

1. **做减法**：不再把本地几百篇 Obsidian 技术笔记强行搬进静态站，博客园与 GitHub 继续承担长篇技术文，本站专心做「作品档案 + 阶段记录 + 日记」。
2. **重秩序**：全部设计变量收口到 `_tokens.scss`，严格遵守 1px 细线、12 列网格与中文字距行高，零多余装饰。
3. **克制动效**：用浏览器原生 View Transitions API 实现类似 PPT“平滑”的跨页变形，不引入任何重型动画库，既灵动又干净。
