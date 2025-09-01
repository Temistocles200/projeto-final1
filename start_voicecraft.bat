@echo off
echo Iniciando VoiceCraft Neural Voice API...
cd /d "%~dp0"
cd api
echo Verificando Python...
python --version
echo.
echo Iniciando servidor na porta 5000...
python voicecraft.py
echo.
echo API finalizada. Pressione qualquer tecla para fechar.
pause