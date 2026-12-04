$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

function Test-Server {
  try { return (Invoke-WebRequest 'http://localhost:5173' -UseBasicParsing -TimeoutSec 3).StatusCode -eq 200 }
  catch { return $false }
}

if (-not (Test-Server)) {
  Write-Host '正在启动开发服务器...' -ForegroundColor Yellow
  Start-Process -FilePath 'cmd.exe' -ArgumentList '/c npm run dev' -WorkingDirectory $root -WindowStyle Hidden
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Seconds 1
    if (Test-Server) { break }
  }
}

if (Test-Server) {
  Write-Host '服务已就绪: http://localhost:5173/#/dashboard' -ForegroundColor Green
  Start-Process 'http://localhost:5173/#/dashboard'
} else {
  Write-Host '启动失败，请检查终端输出。' -ForegroundColor Red
}

Read-Host '按回车关闭本窗口（服务会继续在后台运行）'
