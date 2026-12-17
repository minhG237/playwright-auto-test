# Windows setup: installs Node 22 (if missing or too old), the npm dependencies and the Playwright browser.
# Run from PowerShell:  powershell -ExecutionPolicy Bypass -File .\bootstrap.ps1
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$MinimumNode = [version]'22.13.0'

function Get-NodeVersion {
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) { return $null }
  return [version](& node --version).TrimStart('v')
}

# winget updates the PATH of new shells only, so reload it for this one.
function Update-SessionPath {
  $machine = [Environment]::GetEnvironmentVariable('Path', 'Machine')
  $user = [Environment]::GetEnvironmentVariable('Path', 'User')
  $env:Path = "$machine;$user"
}

$nodeVersion = Get-NodeVersion
if ($null -eq $nodeVersion -or $nodeVersion -lt $MinimumNode) {
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    throw "winget was not found. Install Node 22 from https://nodejs.org, open a new PowerShell and run this script again."
  }
  Write-Host 'Installing Node 22 with winget...'
  winget install --id OpenJS.NodeJS.22 --exact --accept-package-agreements --accept-source-agreements
  Update-SessionPath
  $nodeVersion = Get-NodeVersion
  if ($null -eq $nodeVersion -or $nodeVersion -lt $MinimumNode) {
    throw 'Node 22 was installed but is not on the PATH yet. Open a new PowerShell and run this script again.'
  }
}

Write-Host "Using Node $nodeVersion"

Write-Host 'Installing npm dependencies...'
npm ci
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }

Write-Host "Installing the Playwright browser (downloaded to Playwright's cache folder, outside this project)..."
npx playwright install chromium
if ($LASTEXITCODE -ne 0) { throw 'Playwright browser install failed' }

Write-Host 'Setup complete. Run the tests with: npm test'
