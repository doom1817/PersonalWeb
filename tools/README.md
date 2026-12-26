# 工具脚本说明

| 文件 | 用途 | 状态 |
|------|------|------|
| `deploy.ps1` | 本地执行 `hugo --minify` 并通过免密 SSH/SCP 同步静态文件到腾讯云 Nginx | 已就绪（读取本地 `private/ops/deploy.config.json`） |
| `deploy.config.example.json` | 部署配置示例模板（不含敏感信息） | 已就绪 |
| `polish_diary.py`（规划中） | 阶段 2：调用模型/AstrBot 对草稿日记进行修润并补全标准 Frontmatter | 阶段 2 开发 |
