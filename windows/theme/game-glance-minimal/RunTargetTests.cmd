@echo off
if /i not "%USERNAME%"=="WDAGUtilityAccount" exit /b 3
"%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:exe /out:C:\GameGlanceLabBackup\TargetTests.exe C:\Lab\installer-target\InstallTarget.cs C:\Lab\installer-target\InstallTargetTests.cs >C:\Results\target-tests.txt 2>&1
if errorlevel 1 exit /b %errorlevel%
C:\GameGlanceLabBackup\TargetTests.exe >>C:\Results\target-tests.txt 2>&1
exit /b %errorlevel%
