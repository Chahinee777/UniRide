@echo off
rem Loads demo-data.sql into the running uniride-mysql container (double-click, or run it from a terminal).
rem The file is copied first: piping it through PowerShell would break the accents.
docker cp "%~dp0demo-data.sql" uniride-mysql:/tmp/demo-data.sql || goto :error
docker exec uniride-mysql sh -c "MYSQL_PWD=$MYSQL_ROOT_PASSWORD mysql -uroot --table < /tmp/demo-data.sql" || goto :error
echo Demo data loaded.
if /i not "%~1"=="nopause" pause
exit /b 0
:error
echo Demo data NOT loaded. Is the stack running and healthy? (docker compose ps)
if /i not "%~1"=="nopause" pause
exit /b 1
