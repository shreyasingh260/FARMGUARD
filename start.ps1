# FarmGuard Unified Startup Script
$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot
$backendDir = Join-Path $projectRoot "backend"
$mlDir = Join-Path $projectRoot "ml_service"

# 1. Ensure JAVA_HOME is configured
if (-not $env:JAVA_HOME -or -not (Test-Path "$env:JAVA_HOME\bin\java.exe")) {
    $jdksDir = "$env:USERPROFILE\.jdks"
    $candidateJdks = @("jdk-21.0.10", "openjdk-25", "openjdk-27")
    foreach ($cand in $candidateJdks) {
        $p = Join-Path $jdksDir "$cand\bin\java.exe"
        if (Test-Path $p) {
            $env:JAVA_HOME = Join-Path $jdksDir $cand
            Write-Host "Set JAVA_HOME to: $env:JAVA_HOME" -ForegroundColor Cyan
            break
        }
    }
    if (-not $env:JAVA_HOME) {
        $foundJava = Get-Command java -ErrorAction SilentlyContinue
        if ($foundJava) {
            $env:JAVA_HOME = Split-Path -Parent (Split-Path -Parent $foundJava.Source)
            Write-Host "Auto-detected JAVA_HOME: $env:JAVA_HOME" -ForegroundColor Cyan
        } else {
            Write-Host "Warning: JAVA_HOME could not be auto-detected. Please ensure Java 17+ is installed." -ForegroundColor Yellow
        }
    }
}
if ($env:JAVA_HOME) {
    $env:Path = "$env:JAVA_HOME\bin;$env:Path"
}

# 2. Start ML Inference Service (FastAPI on port 8100)
Write-Host "=== Starting FarmGuard ML Service (FastAPI on port 8100) ===" -ForegroundColor Green
$mlProcess = Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", "Set-Location '$mlDir'; python -m uvicorn app:app --port 8100" -PassThru

# 3. Start FarmGuard Backend (Spring Boot on port 8080)
Write-Host "=== Starting FarmGuard Backend (Spring Boot on port 8080) ===" -ForegroundColor Green
$backendProcess = Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", "Set-Location '$backendDir'; `$env:JAVA_HOME='$env:JAVA_HOME'; `$env:Path='$env:JAVA_HOME\bin;`$env:Path'; .\mvnw.cmd spring-boot:run" -PassThru

Write-Host "Waiting for backend on http://localhost:8080/api/health..." -ForegroundColor Yellow
$retries = 30
$backendReady = $false
while ($retries -gt 0) {
    Start-Sleep -Seconds 2
    try {
        $health = Invoke-RestMethod -Uri "http://localhost:8080/api/health" -TimeoutSec 2 -ErrorAction Stop
        if ($health.status -eq "UP") {
            $backendReady = $true
            break
        }
    } catch {
        $retries--
        Write-Host "." -NoNewline
    }
}

Write-Host ""
if ($backendReady) {
    Write-Host "Backend is online and ready!" -ForegroundColor Green
} else {
    Write-Host "Backend is still starting or failed. Frontend will start with offline fallback mode." -ForegroundColor Yellow
}

# 4. Start FarmGuard Frontend (Vite on port 5173)
Write-Host "=== Starting FarmGuard Frontend (Vite on port 5173) ===" -ForegroundColor Green
Set-Location $projectRoot
npm run dev
