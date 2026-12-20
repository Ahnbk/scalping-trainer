@echo off
rem Ask Antigravity Neon (medium) to write the v12 plan and code proposal. Workspace = C:\DATA\cording so it can read the fork.
cd /d C:\DATA\cording
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0neon.ps1" -Root C:\DATA\cording -Log scalping-trainer\docs\review\work\agy-plan.log -Ask "Do not run any shell or terminal command; use only file read, file search, file write and web search tools. Read scalping-trainer/docs/review/work/plan-request.md and do exactly what it says. Create only the two files it names."
