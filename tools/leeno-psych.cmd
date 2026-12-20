@echo off
rem Neon drafts leeno psych data (new file only).
cd /d C:\DATA\cording\scalping-trainer
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0neon.ps1" -Root C:\DATA\cording\scalping-trainer -Log docs\review\work\agy-leeno-psych.log -Ask "Do not run any shell or terminal command; use only file read, file search and file write tools. Read AGENTS.md, then read docs/review/work/leeno-psych-request.md and do exactly what it says. Create only the file it names. Do not edit any existing file."
