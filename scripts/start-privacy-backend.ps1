param([switch]$Tls)
$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
Push-Location (Join-Path $taskRoot 'backend')
try {
    if ($Tls) {
        if (-not $env:PRIVACY_TLS_KEYSTORE -or -not $env:PRIVACY_TLS_PASSWORD) {
            throw '请先设置 PRIVACY_TLS_KEYSTORE 与 PRIVACY_TLS_PASSWORD。'
        }
        & .\mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=privacy-tls'
    } else {
        & .\mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=privacy-local'
    }
    if ($LASTEXITCODE -ne 0) { throw "后端退出，代码 $LASTEXITCODE" }
} finally { Pop-Location }
