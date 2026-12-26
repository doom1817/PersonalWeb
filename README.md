# Kdoom — Personal Archive

基于 **Hugo + Markdown + 腾讯云 Nginx** 构建的个人数字档案站（已上线：[kdoom.online](https://kdoom.online/)）。

定位：**个人作品档案（Projects）+ 成长与学习日志（Journal）+ 个人简介与动态（About / Now / Archive / Links）**。视觉遵循 [docs/DESIGN.md](docs/DESIGN.md) 定义的 **Swiss Red Editorial Archive** 规范，坚持纯静态、零数据库、零外部运行时依赖、随时可迁移。

> 注：AstrBot 机器人插件已拆分为独立仓库维护，与本站源码解耦。

## 目录结构

```text
PersonalWeb/
├── README.md                 ← 项目说明与目录入口
├── .gitignore                ← 严格屏蔽 private/、.workbuddy/、构建产物与缓存
├── docs/                     ← 项目公开文档（不含 IP/密钥等敏感信息）
│   ├── DESIGN.md             ← 视觉系统与交互设计规范
│   ├── 01-计划与目标.md      ← 项目定位、阶段路线图与进度
│   ├── 02-设计决策.md        ← 架构取舍与安全边界
│   ├── 03-内容与发布规范.md  ← 栏目分工、Markdown 模板与隐私红线
│   ├── 04-AI写作与提交流程规范.md
│   └── 05-维护与内容操作手册.md
├── site/                     ← Hugo 网站源码（原生模板、模块化 CSS/JS 与公开内容）
│   ├── hugo.toml             ← 站点配置、导航、Now 状态与备案信息
│   ├── content/
│   │   ├── projects/         ← 精选项目档案（Page Bundle）
│   │   ├── journal/          ← 按年归档的公开日志与学习记录
│   │   ├── about/            ← 关于页与近期关注
│   │   ├── archive/          ← 全站自动按年归档索引
│   │   └── links/            ← 外链目录
│   ├── data/                 ← 数据驱动配置（如 external-links.yaml）
│   ├── assets/               ← 模块化 CSS（01-tokens ~ 06-interactions）与 Vanilla JS
│   ├── layouts/              ← Hugo 原生页面模板、partials、shortcodes 与 render hooks
│   └── static/               ← 静态资源（favicon、OG 分享图、Archify 交互架构图）
├── avatar/                   ← 站内互动小搭档 / 档案监视窗设计说明与扩展目录
├── tools/                    ← 部署脚本（deploy.ps1）与配置示例模板
└── private/                  ← 本地私密区（已 .gitignore，绝不入库、绝不发布）
    ├── ops/                  ← 本地运维记录与部署参数（deploy.config.json）
    ├── diary/                ← 仅自己可见的私密日记
    └── drafts/               ← 未审草稿箱
```

## 快速命令

```powershell
# 1. 本地开发实时预览（含 draft: true 草稿）
cd E:\PersonalWeb\site
hugo server -D

# 2. 演练生产构建（仅生成 site/public，不上传）
E:\PersonalWeb\tools\deploy.ps1 -DryRun

# 3. 一键构建并部署到腾讯云 Nginx
E:\PersonalWeb\tools\deploy.ps1
```

## 文档导航

- **设计系统与实现规范**：[docs/DESIGN.md](docs/DESIGN.md)
- 规划与进度：[docs/01-计划与目标.md](docs/01-计划与目标.md)
- 架构与安全决策：[docs/02-设计决策.md](docs/02-设计决策.md)
- 写作与发布规范：[docs/03-内容与发布规范.md](docs/03-内容与发布规范.md)
- AI 写作与提交流程规范：[docs/04-AI写作与提交流程规范.md](docs/04-AI写作与提交流程规范.md)
- 维护与内容操作手册：[docs/05-维护与内容操作手册.md](docs/05-维护与内容操作手册.md)
