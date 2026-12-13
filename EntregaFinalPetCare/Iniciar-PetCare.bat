@echo off
REM ============================================================
REM  PetCare - Ejecutable para Windows (doble clic)
REM  Instala dependencias la primera vez, compila y abre la app
REM  en http://localhost:4173 con el backend simulado.
REM ============================================================
title PetCare
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  [PetCare] No se encontro Node.js. Instala Node.js 22 LTS desde https://nodejs.org y vuelve a intentar.
  echo.
  pause
  exit /b 1
)
if not exist node_modules (
  echo [PetCare] Instalando dependencias por primera vez, espera un momento...
  call npm install
  if errorlevel 1 goto error
)
call npm start
if errorlevel 1 goto error
exit /b 0

:error
echo.
echo  [PetCare] Ocurrio un error. Revisa los mensajes de arriba.
pause
exit /b 1
