@echo off
rem Headless review with Antigravity CLI (agy). Report goes to docs\review\inbox, log to docs\review\work\agy-run.log
cd /d C:\DATA\cording\scalping-trainer
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0neon.ps1" -Root C:\DATA\cording\scalping-trainer -Log docs\review\work\agy-run.log -Ask "Do not run any shell or terminal command; use only file read, file search and file write tools. Read docs/review/README.md and AGENTS.md and follow them exactly. Do not edit any existing file. Read docs/review/work/review-request.md and do exactly what it says. Create exactly the one report file it names, in Korean." %*
