@echo off
rem Ask Antigravity Neon (medium) to compare app content with the source YouTube channels.
cd /d C:\DATA\cording\scalping-trainer
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0neon.ps1" -Root C:\DATA\cording\scalping-trainer -Log docs\review\work\agy-yt.log -Ask "Do not run any shell or terminal command. You may use web search and web page reading tools, plus file read, file search and file write tools. Read docs/review/work/yt-request.md and do exactly what it says. Create only the one file it names."
