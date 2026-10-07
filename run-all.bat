@echo off
echo ===================================================
echo Launching Movie Reservation System (SE Project)
echo ===================================================
echo Starting Spring Boot Backend (http://localhost:8080)...
start "Backend (Spring Boot: 8080)" cmd /k "%~dp0run-backend.bat"
timeout /t 3 /nobreak >nul
echo Starting Frontend (http://localhost:8081)...
start "Frontend (Vite: 8081)" cmd /k "%~dp0run-frontend.bat"
echo.
echo Both servers are starting up in separate windows!
echo - Frontend Web App: http://localhost:8081
echo - Backend REST API: http://localhost:8080/api
echo.
