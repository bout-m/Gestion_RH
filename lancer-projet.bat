@echo off
title Lancement Gestion RH
echo ==============================================
echo    LANCEMENT DU PROJET GESTION RH (PFA)
echo ==============================================
echo.

echo Verification de MySQL (XAMPP)...
sc query MySQL >nul 2>&1
echo Assurez-vous que MySQL est demarre dans XAMPP Control Panel.
echo.

echo [1/2] Demarrage du Backend Laravel (Port 8000)...
start "Backend - Laravel (Port 8000)" cmd /k "cd /d %~dp0Gestion-RH-backend-main && php artisan serve --port=8000"

timeout /t 2 /nobreak >nul

echo [2/2] Demarrage du Frontend React (Port 3000)...
start "Frontend - React (Port 3000)" cmd /k "cd /d %~dp0Gestion-RH-frontend-main && npm start"

echo.
echo ==============================================
echo  Le site va s'ouvrir sur : http://localhost:3000
echo.
echo  Identifiants de connexion :
echo    - Email    : admin@rh.ma
echo    - Password : password123
echo ==============================================
pause
