@echo off
setlocal EnableDelayedExpansion
title Antigravity Cartoon 2D-in-3D World Skill - by naufal-devs

echo ================================================================
echo   ANTIGRAVITY CARTOON 2D-IN-3D WORLD (Windows 1-Click)
echo   Skill  : /cartoon-3d (Three.js + 2D Round-Head Billboards)
echo   Author : naufal-devs (https://github.com/naufal-devs)
echo   Target : Google Antigravity (App / CLI / IDE)
echo ================================================================
echo.

set "GB="
for %%P in (
  "%ProgramFiles%\Git\bin\bash.exe"
  "%ProgramFiles(x86)%\Git\bin\bash.exe"
  "%LOCALAPPDATA%\Programs\Git\bin\bash.exe"
) do (
  if not defined GB if exist %%P set "GB=%%~P"
)

if not defined GB (
  for /f "delims=" %%G in ('where git 2^>nul') do (
    if not defined GB (
      for %%D in ("%%~dpG..") do (
        if exist "%%~fD\bin\bash.exe" set "GB=%%~fD\bin\bash.exe"
      )
    )
  )
)

if not defined GB (
  where winget >nul 2>&1
  if not errorlevel 1 (
    echo Git for Windows belum terpasang. Memasang otomatis lewat winget...
    winget install --id Git.Git -e --silent --accept-package-agreements --accept-source-agreements --disable-interactivity
    for %%P in (
      "%ProgramFiles%\Git\bin\bash.exe"
      "%ProgramFiles(x86)%\Git\bin\bash.exe"
      "%LOCALAPPDATA%\Programs\Git\bin\bash.exe"
    ) do (
      if not defined GB if exist %%P set "GB=%%~P"
    )
  )
)

if not defined GB (
  echo Git for Windows belum terpasang.
  echo Pasang dulu dari https://git-scm.com/download/win lalu klik INSTAL.bat lagi.
  pause
  exit /b 1
)

"%GB%" "%~dp0install-windows.sh" %*
endlocal
