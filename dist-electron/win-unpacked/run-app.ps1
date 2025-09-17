# PowerShell script to run BDB Data Management System
Write-Host "Starting BDB Data Management System..." -ForegroundColor Green

# Check if Node.js is available
try {
    $nodeVersion = node --version
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Node.js not found. Please install Node.js first." -ForegroundColor Red
    Write-Host "Download from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check if package.json exists
if (Test-Path "package.json") {
    Write-Host "Package.json found" -ForegroundColor Green
} else {
    Write-Host "Package.json not found" -ForegroundColor Red
    exit 1
}

# Install dependencies if node_modules doesn't exist
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
    Write-Host "Dependencies installed" -ForegroundColor Green
}

# Start the application
Write-Host "Starting Electron app..." -ForegroundColor Green
npm start

if ($LASTEXITCODE -eq 0) {
    Write-Host "App started successfully!" -ForegroundColor Green
} else {
    Write-Host "App failed to start" -ForegroundColor Red
    Write-Host "Try running: npm install" -ForegroundColor Yellow
}
