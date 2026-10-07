@echo off
setlocal
cd /d "%~dp0backend" || exit /b 1
if not defined DB_PASSWORD (
 echo Set DB_PASSWORD in this terminal before starting the backend.
 exit /b 1
)
call mvnw.cmd spring-boot:run
pause
