# Khởi động backend + 2 frontend trên Windows, mỗi service một cửa sổ PowerShell.
# Chạy: powershell -ExecutionPolicy Bypass -File 07_SourceCode/run_servers.ps1
$root = $PSScriptRoot
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root/backend'; node server.js"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root/frontend-web'; npm run dev"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root/frontend-admin'; npm run dev"
