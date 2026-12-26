@echo off
rem Generic Neon job: tools\ask.cmd NAME  -> reads docs\review\work\NAME-request.md, log docs\review\work\agy-NAME.log
cd /d C:\DATA\cording\scalping-trainer
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0neon.ps1" -Root C:\DATA\cording\scalping-trainer -Log docs\review\work\agy-%1.log -Ask "Do not run any shell or terminal command; use only file read, file search and file write tools. Read AGENTS.md, then read docs/review/work/%1-request.md and do exactly what it says. Do not edit any existing file. Create only the files it names, in Korean."
