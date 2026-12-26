# 一键构建并部署 Hugo 静态站点到腾讯云 Nginx
# 使用前请复制 tools/deploy.config.example.json 为 private/ops/deploy.config.json 并填入真实参数

[CmdletBinding()]
param(
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$siteDir = Join-Path $repoRoot "site"
$publicDir = Join-Path $siteDir "public"
$configPath = Join-Path $repoRoot "private\ops\deploy.config.json"

if (-not (Test-Path $configPath)) {
    Write-Error "未找到部署配置文件：$configPath`n请参考 tools\deploy.config.example.json 创建。"
}

$cfg = Get-Content -Raw -Path $configPath | ConvertFrom-Json

$hugoCmd = Get-Command hugo -ErrorAction SilentlyContinue
$hugoBin = if ($hugoCmd) { $hugoCmd.Source } else { Join-Path $env:LOCALAPPDATA "Programs\Hugo\hugo.exe" }
if (-not (Test-Path $hugoBin)) {
    Write-Error "未找到 hugo 可执行文件，请确认已安装 Hugo Extended。"
}

Write-Host "[1/3] 构建 Hugo 静态文件..." -ForegroundColor Cyan
Push-Location $siteDir
try {
    & $hugoBin --minify --cleanDestinationDir
    if ($LASTEXITCODE -ne 0) { throw "Hugo 构建失败，退出码：$LASTEXITCODE" }
} finally {
    Pop-Location
}

if (-not (Test-Path $publicDir)) {
    Write-Error "构建产物目录不存在：$publicDir"
}

$target = "$($cfg.sshUser)@$($cfg.serverHost):$($cfg.remoteWebRoot)"
Write-Host "[2/3] 目标目录：$target (SSH 端口 $($cfg.sshPort))" -ForegroundColor Cyan

if ($DryRun) {
    Write-Host "[DryRun] 跳过上传。本地构建产物位于：$publicDir" -ForegroundColor Yellow
    exit 0
}

Write-Host "[3/3] 通过 SCP 同步静态文件到服务器..." -ForegroundColor Cyan
scp -i $cfg.sshKeyPath -P $cfg.sshPort -r "$publicDir\*" "$target/"

Write-Host "部署完成。" -ForegroundColor Green
