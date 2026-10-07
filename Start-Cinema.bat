@echo off
setlocal
title Start Movie Reservation System

cd /d "%~dp0"

set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot"
set "PATH=%JAVA_HOME%\bin;%PATH%"
set "DB_USERNAME=sa"
set "DB_URL=jdbc:sqlserver://localhost:1433;databaseName=movie_reservation_db;encrypt=false;trustServerCertificate=true"

set "DB_PASSWORD=123"

if not defined DB_PASSWORD (
    echo No password entered. Please try again.
    pause
    exit /b 1
)

start "Movie Backend" cmd /c call "%~dp0run-backend.bat"

rem The frontend does not need database credentials.
set "DB_PASSWORD="
start "Movie Frontend" cmd /c call "%~dp0run-frontend.bat"

echo Both startup windows have been opened.
echo Wait for the backend to show:
echo Started MovieReservationApplication
echo.
echo Then press any key to open the website.
timeout /t 10 /nobreak >nul
start "" "http://localhost:8081"
endlocal