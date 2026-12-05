@echo off
title Veera Silambam Academy - Launcher
color 0A

echo ======================================================================
echo             VEERA SILAMBAM ACADEMY MANAGEMENT SYSTEM                  
echo ======================================================================
echo.
echo [1/3] Starting ASP.NET Core 8 Backend Web API on http://localhost:5000...
echo       (Database will auto-initialize and seed tables if not yet created)
echo.
start "Silambam Backend API (Port 5000)" cmd /k "cd /d %~dp0backend\SilambamInstitute.API && dotnet run"

echo Waiting 5 seconds for backend to start up...
timeout /t 5 /nobreak >nul

echo.
echo [2/3] Starting React + Vite Frontend on http://localhost:5173...
echo.
start "Silambam Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo Waiting 3 seconds for frontend server...
timeout /t 3 /nobreak >nul

echo.
echo [3/3] Opening academy website in your default web browser...
start http://localhost:5173

echo.
echo ======================================================================
echo SUCCESS: Both servers are running!
echo.
echo Frontend (Website & Admin):  http://localhost:5173
echo Backend API (Swagger Docs): http://localhost:5000/swagger
echo.
echo Admin Login:  admin / Admin@123
echo.
echo NOTE: Keep the two command prompt windows open while using the app.
echo       To stop the servers, simply close those two command windows.
echo ======================================================================
echo.
pause
