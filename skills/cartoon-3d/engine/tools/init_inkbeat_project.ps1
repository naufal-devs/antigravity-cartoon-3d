param(
  [Parameter(Mandatory=$true)][string]$Slug,
  [string]$Workspace = (Get-Location).Path
)

$ErrorActionPreference = "Stop"
$SkillDir = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$Template = Join-Path $SkillDir "engine\inkbeat-template"
$InkPathFile = Join-Path $SkillDir "engine\inkbeat_path.txt"
$SharedEnv = if (Test-Path $InkPathFile) { (Get-Content $InkPathFile -Raw).Trim() } else { "" }
$Target = Join-Path $Workspace "reels\cartoon-3d\$Slug"

if (Test-Path $Target) {
  Write-Host "[init_inkbeat] Folder already exists: $Target"
} else {
  Copy-Item -Recurse -Force $Template $Target
  New-Item -ItemType Directory -Force "$Target\audio", "$Target\stills", "$Target\out" | Out-Null
}

$SharedNM = if ($SharedEnv) { Join-Path $SharedEnv "node_modules" } else { "" }
$TargetNM = Join-Path $Target "node_modules"
if (!(Test-Path $TargetNM)) {
  if ($SharedNM -and (Test-Path $SharedNM)) {
    cmd /c mklink /J "`"$TargetNM`"" "`"$SharedNM`"" | Out-Null
    Write-Host "[init_inkbeat] Linked shared node_modules -> $SharedNM"
  } else {
    Push-Location $Target
    npm install --no-audit --no-fund
    Pop-Location
  }
}

Write-Host "[init_inkbeat] Ready: $Target"
