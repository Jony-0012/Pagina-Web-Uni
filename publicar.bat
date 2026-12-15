@echo off
setlocal EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"

echo ==================================================
echo   PUBLICAR APUNTES ETSEIB EN GITHUB PAGES
echo ==================================================
echo.

echo [1/4] Regenerando catalog.json...
python3 scripts/build_catalog.py 2>nul
if errorlevel 1 (
    python scripts/build_catalog.py 2>nul
    if errorlevel 1 (
        py scripts/build_catalog.py
        if errorlevel 1 (
            echo.
            echo [ERROR] No se pudo ejecutar Python para generar catalog.json.
            pause
            exit /b 1
        )
    )
)

echo.
echo [2/4] Comprobando cambios en la carpeta...
set "HAS_CHANGES="
for /f "delims=" %%i in ('git status --porcelain') do set "HAS_CHANGES=1"

if not defined HAS_CHANGES (
    echo No hay archivos nuevos, modificados ni eliminados. Todo esta ya actualizado.
    echo.
    pause
    exit /b 0
)

git status --short
echo.

set "MSG="
set /p MSG="Descripcion breve del cambio (pulsa Enter para mensaje automatico): "
if "%MSG%"=="" (
    for /f %%t in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HH:mm"') do set "NOW=%%t"
    set "MSG=chore: actualizar apuntes (!NOW!)"
)

echo.
echo [3/4] Preparando commit...
git add -A
git commit -m "!MSG!"
if errorlevel 1 (
    echo.
    echo [ERROR] No se pudo crear el commit.
    pause
    exit /b 1
)

echo.
echo [4/4] Sincronizando y subiendo a GitHub (origin main)...
git pull --rebase origin main
if errorlevel 1 (
    echo.
    echo [ERROR] No se pudo sincronizar con GitHub antes de subir.
    pause
    exit /b 1
)
git push origin main
if errorlevel 1 (
    echo.
    echo [ERROR] Fallo al subir a GitHub. Revisa tu conexion o sesion de Git.
    pause
    exit /b 1
)

echo.
echo ==================================================
echo   LISTO! GitHub Actions actualizara la web en ~1 min:
echo   https://jony-0012.github.io/Pagina-Web-Uni/
echo ==================================================
echo.
pause

@echo off
git add .
git commit -m "Actualización de apuntes"
git push

echo.
echo Sincronizando nuevos apuntes con AnythingLLM...
python sync_anythingllm.py
pause
