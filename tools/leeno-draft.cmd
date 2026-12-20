@echo off
rem Neon drafts leeno lessons and quiz data (new files only).
cd /d C:\DATA\cording\scalping-trainer
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0neon.ps1" -Root C:\DATA\cording\scalping-trainer -Log docs\review\work\agy-leeno-draft.log -Ask "Do not run any shell or terminal command; use only file read, file search, file write and web search tools. Read AGENTS.md, then read docs/review/work/leeno-draft-request.md and do exactly what it says. Create only the files it names. Do not edit any existing file."
