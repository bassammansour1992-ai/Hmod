
@echo off
set "params=%*"
cd /d "%~dp0"
set SCRIPT="%TEMP%\%RANDOM%-%RANDOM%-%RANDOM%-%RANDOM%.vbs"
echo Set oWS = WScript.CreateObject("WScript.Shell") >> %SCRIPT%
echo sLinkFile = oWS.ExpandEnvironmentStrings("%%USERPROFILE%%\Desktop\محامي برو.lnk") >> %SCRIPT%
echo Set oLink = oWS.CreateShortcut(sLinkFile) >> %SCRIPT%
echo oLink.TargetPath = "C:\Program Files\Google\Chrome\Application\chrome.exe" >> %SCRIPT%
echo oLink.Arguments = "--app=http://localhost:5173" >> %SCRIPT%
echo oLink.Description = "نظام محامي برو لإدارة المكتب" >> %SCRIPT%
echo oLink.WorkingDirectory = "%~dp0" >> %SCRIPT%
echo oLink.Save >> %SCRIPT%
cscript /nologo %SCRIPT%
del %SCRIPT%
echo ---------------------------------------------------------
echo تم انشاء ايقونة "محامي برو" على سطح المكتب بنجاح!
echo الان يمكنك فتح البرنامج مباشرة من سطح المكتب.
echo ---------------------------------------------------------
pause
