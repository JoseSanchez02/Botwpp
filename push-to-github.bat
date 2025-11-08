@echo off
cd C:\Users\joses\WebstormProjects\Botwpp
echo Agregando archivos...
git add .
echo.
echo Haciendo commit...
git commit -m "Bot de WhatsApp con autenticacion JWT y API de clima"
echo.
echo Agregando repositorio remoto...
git remote add origin https://github.com/JoseSanchez02/Botwpp.git 2>nul
echo.
echo Configurando rama main...
git branch -M main
echo.
echo Subiendo a GitHub...
git push -u origin main
echo.
echo Listo!
pause

