@echo off
rem Open the trainer in Brave (falls back to the default browser)
set "B=C:\Program Files\BraveSoftware\Brave-Browser\Applicationrave.exe"
if exist "%B%" (start "" "%B%" "%~dp0index.html") else (start "" "%~dp0index.html")
