@echo off
cd /d "%~dp0"
title Atualizar dashboard
echo Feche as janelas do backend e do frontend antes de continuar.
pause

cd sync-work-order-service
if exist prisma\dev.db copy /Y prisma\dev.db prisma\dev.db.bak
call npm ci || goto erro
call npx prisma migrate deploy || goto erro
call npx prisma generate || goto erro
call npm run build || goto erro

cd ..\dashboard-work-order
call npm ci || goto erro
call npm run build || goto erro

echo.
echo Atualizacao concluida. Abra o startWindows.bat.
pause
exit /b 0

:erro
echo.
echo A atualizacao falhou. Veja a mensagem acima.
pause
exit /b 1
