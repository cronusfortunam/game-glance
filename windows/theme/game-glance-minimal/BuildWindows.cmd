@echo off
setlocal
pushd "%~dp0"
"%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /define:GENERAL_INSTALLER /out:"%~2" /r:System.Web.Extensions.dll /r:System.Windows.Forms.dll /resource:"%~1",plugin.star /resource:skin.json,skin.json /resource:bigpicture.custom.css,bigpicture.custom.css /resource:menu-views.js,menu-views.js LabSetup.cs InstallTarget.cs
exit /b %errorlevel%
