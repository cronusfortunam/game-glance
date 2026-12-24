@echo off
if /i not "%USERNAME%"=="WDAGUtilityAccount" exit /b 3
"%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:exe /out:C:\GameGlanceLabBackup\TargetRoundTripTests.exe /r:System.Web.Extensions.dll C:\Lab\installer-target\TargetRoundTripTests.cs >C:\Results\target-roundtrip.txt 2>&1
if errorlevel 1 exit /b %errorlevel%
C:\GameGlanceLabBackup\TargetRoundTripTests.exe C:\GameGlanceLabBackup\TargetWindows.exe >>C:\Results\target-roundtrip.txt 2>&1
exit /b %errorlevel%
