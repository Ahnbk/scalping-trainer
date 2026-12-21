@echo off
rem Neon draft: glossary terms (docs/review/work/terms-request.md -> docs/review/work/terms-draft.js)
cd /d C:\DATA\cording
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0neon.ps1" -Root C:\DATA\cording -Log scalping-trainer\docs\review\work\agy-terms.log -Ask "Do not run any shell or terminal command; use only file read, file search and file write tools. Read scalping-trainer/AGENTS.md, then read scalping-trainer/docs/review/work/terms-request.md and do exactly what it says. Create only the file it names."
echo EXIT %ERRORLEVEL% >> scalping-trainer\docs\review\work\agy-terms.log
