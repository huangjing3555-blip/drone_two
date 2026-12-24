$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
Push-Location $taskRoot
try {
    & node --test scripts/test-privacy.mjs
    if ($LASTEXITCODE -ne 0) { throw '浏览器算法兼容测试未通过。' }
    Push-Location backend
    try {
        & .\mvnw.cmd -Pprivacy-tests test
        if ($LASTEXITCODE -ne 0) { throw 'Java 隐私模块测试未通过。' }
    } finally { Pop-Location }
} finally { Pop-Location }
