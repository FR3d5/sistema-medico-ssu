@echo off
REM =============================================
REM Script de Backup Automatico
REM Sistema de Informes Medicos SSU-UNSXX
REM =============================================

echo ========================================
echo  BACKUP DE BASE DE DATOS
echo  Sistema de Informes Medicos
echo ========================================
echo.

REM Configuracion
set MYSQL_PATH=C:\xampp\mysql\bin
set DB_NAME=informes_medicos
set DB_USER=root
set DB_PASS=

REM Crear carpeta de backups si no existe
if not exist "backups" mkdir backups

REM Generar nombre de archivo con fecha y hora
for /f "tokens=2 delims==" %%a in ('wmic OS Get localdatetime /value') do set "dt=%%a"
set "YYYY=%dt:~0,4%"
set "MM=%dt:~4,2%"
set "DD=%dt:~6,2%"
set "HH=%dt:~8,2%"
set "Min=%dt:~10,2%"
set "Sec=%dt:~12,2%"

set BACKUP_FILE=backups\backup_%YYYY%-%MM%-%DD%_%HH%-%Min%-%Sec%.sql

echo Creando backup de la base de datos...
echo Archivo: %BACKUP_FILE%
echo.

REM Ejecutar mysqldump
"%MYSQL_PATH%\mysqldump.exe" -u%DB_USER% %DB_NAME% > "%BACKUP_FILE%" 2>nul

if %ERRORLEVEL% EQU 0 (
    echo [OK] Backup creado exitosamente!
    echo Ubicacion: %CD%\%BACKUP_FILE%
    
    REM Mostrar tamano del archivo
    for %%A in ("%BACKUP_FILE%") do echo Tamano: %%~zA bytes
    
    REM Comprimir el backup (si tienes 7-Zip instalado)
    if exist "C:\Program Files\7-Zip\7z.exe" (
        echo.
        echo Comprimiendo backup...
        "C:\Program Files\7-Zip\7z.exe" a -tzip "%BACKUP_FILE%.zip" "%BACKUP_FILE%" >nul
        if %ERRORLEVEL% EQU 0 (
            echo [OK] Backup comprimido: %BACKUP_FILE%.zip
            del "%BACKUP_FILE%"
        )
    )
) else (
    echo [ERROR] No se pudo crear el backup!
    echo.
    echo Posibles causas:
    echo - MySQL no esta ejecutandose
    echo - Credenciales incorrectas
    echo - Base de datos no existe
    echo.
    echo Verifica:
    echo 1. Que MySQL este ejecutandose en XAMPP
    echo 2. Que la base de datos '%DB_NAME%' exista
    echo 3. Las credenciales en este script
)

echo.
echo ========================================
pause
