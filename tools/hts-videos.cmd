@echo off
rem Neon: find source videos for the HTS setup course (hts-video-request.md -> hts-videos.md)
cd /d C:\DATA\cording
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0neon.ps1" -Root C:\DATA\cording -Log scalping-trainer\docs\review\work\agy-hts-video.log -Ask "Do not run any shell or terminal command; use only web search, web page read, file read, file search and file write tools. Read scalping-trainer/AGENTS.md, then read scalping-trainer/docs/review/work/hts-video-request.md and do exactly what it says. Create only the file it names."
echo EXIT %ERRORLEVEL% >> scalping-trainer\docs\review\work\agy-hts-video.log
