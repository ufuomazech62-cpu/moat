# Optional: run Moat as a real Windows service (starts at boot, even before login).
# Uses NSSM (the Non-Sucking Service Manager). Run PowerShell as Administrator.
$ErrorActionPreference = 'Stop'
$Root = Resolve-Path (Join-Path $PSScriptRoot '..\..')
if (-not (Get-Command nssm -ErrorAction SilentlyContinue)) { winget install -e --id NSSM.NSSM --accept-source-agreements --accept-package-agreements }
$node = (Get-Command node).Source
nssm install Moat $node "server\index.js"
nssm set Moat AppDirectory $Root
nssm set Moat AppStdout (Join-Path $Root 'data\service.log')
nssm set Moat AppStderr (Join-Path $Root 'data\service.log')
nssm set Moat AppEnvironmentExtra PORT=8787
nssm start Moat
Write-Host 'Service "Moat" installed and started. Manage it in services.msc.' -ForegroundColor Green
