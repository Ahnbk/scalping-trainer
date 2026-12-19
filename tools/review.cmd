@echo off
rem Headless review with Antigravity CLI (agy). Report goes to docs\review\inbox, log to docs\review\work\agy-run.log
cd /d C:\DATA\cording\scalping-trainer
"%LOCALAPPDATA%\agy\bin\agy.exe" --model gemini-4-neon-medium --mode accept-edits -p "Do not run any shell or terminal command; use only file read, file search and file write tools. Read docs/review/README.md and follow it exactly. Do not edit any existing file. Review the code change in docs/review/work/diff-v12.txt (git range before-v12..HEAD of this repo; intended decisions are in docs/plans/v12_plan.md section 10) and read the changed source files to confirm each finding. Then create exactly one new file: docs/review/inbox/2026-12-20-v12-review.md, written in Korean, using the item format in the README, at most 10 findings, most severe first, only findings you confirmed in the code." > docs\review\work\agy-run.log 2>&1
echo EXIT %ERRORLEVEL%>> docs\review\work\agy-run.log
