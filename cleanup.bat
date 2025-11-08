@echo off
echo ========================================
echo   Limpieza del Bot de WhatsApp
echo ========================================
echo.
echo Este script eliminara las carpetas de cache
echo y autenticacion para solucionar problemas.
echo.
echo Presiona Ctrl+C para cancelar...
timeout /t 5
echo.

echo Eliminando carpeta .wwebjs_auth...
if exist .wwebjs_auth (
    rmdir /s /q .wwebjs_auth
    echo ✓ Carpeta .wwebjs_auth eliminada
) else (
    echo - Carpeta .wwebjs_auth no existe
)

echo Eliminando carpeta .wwebjs_cache...
if exist .wwebjs_cache (
    rmdir /s /q .wwebjs_cache
    echo ✓ Carpeta .wwebjs_cache eliminada
) else (
    echo - Carpeta .wwebjs_cache no existe
)

echo.
echo ========================================
echo   Limpieza completada
echo ========================================
echo.
echo Ahora ejecuta: node index.js
echo.
pause

