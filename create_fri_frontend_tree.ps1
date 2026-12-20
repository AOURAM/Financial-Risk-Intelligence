[CmdletBinding()]
param(
    [string]$ProjectRoot = (Get-Location).Path
)

$ErrorActionPreference = 'Stop'
$ProjectRoot = [System.IO.Path]::GetFullPath($ProjectRoot)

$directories = @(
    'frontend/public/assets',
    'frontend/src/app',
    'frontend/src/components/layout',
    'frontend/src/components/ui',
    'frontend/src/features/landing',
    'frontend/src/features/authentication',
    'frontend/src/features/onboarding',
    'frontend/src/features/dashboard',
    'frontend/src/features/companies',
    'frontend/src/features/documents',
    'frontend/src/features/diagnostics/financial-health',
    'frontend/src/features/diagnostics/credit-risk',
    'frontend/src/features/diagnostics/fraud-detection',
    'frontend/src/features/diagnostics/cash-flow',
    'frontend/src/features/diagnostics/bankruptcy-risk',
    'frontend/src/features/historical-analysis',
    'frontend/src/features/simulator',
    'frontend/src/features/reports',
    'frontend/src/features/settings',
    'frontend/src/hooks',
    'frontend/src/i18n/locales/en',
    'frontend/src/i18n/locales/fr',
    'frontend/src/services',
    'frontend/src/types',
    'frontend/src/utils',
    'frontend/src/styles',
    'frontend/tests',
    'design/approved-stitch-screens'
)

$files = @(
    'frontend/src/app/App.tsx',
    'frontend/src/app/routes.tsx',
    'frontend/src/main.tsx',
    'frontend/index.html',
    'frontend/package.json',
    'frontend/vite.config.ts',
    'README.md',
    '.gitignore',
    '.env.example'
)

foreach ($relativePath in $directories) {
    $path = Join-Path $ProjectRoot $relativePath
    New-Item -ItemType Directory -Path $path -Force | Out-Null
}

foreach ($relativePath in $files) {
    $path = Join-Path $ProjectRoot $relativePath
    if (-not (Test-Path -LiteralPath $path)) {
        New-Item -ItemType File -Path $path -Force | Out-Null
        Write-Host "Created file: $relativePath"
    } else {
        Write-Host "Kept existing file: $relativePath"
    }
}

Write-Host "`nFrontend tree created at: $ProjectRoot"
Write-Host 'Open this folder in VS Code to view the structure in Explorer.'
