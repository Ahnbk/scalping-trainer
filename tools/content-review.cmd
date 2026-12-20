@echo off
rem Headless content-logic review with Antigravity CLI (agy). Report goes to docs\review\inbox
cd /d C:\DATA\cording\scalping-trainer
"%LOCALAPPDATA%\agy\bin\agy.exe" --model gemini-4-neon-medium --mode accept-edits -p "Do not run any shell or terminal command; use only file read, file search and file write tools. Read docs/review/README.md and follow it exactly. Do not edit any existing file. Read docs/review/work/content-request.md and do exactly the content review it asks for, reading the listed source files to confirm each finding. Then create exactly one new file: docs/review/inbox/2026-12-20-content-review.md, written in Korean, using the item format in the README, at most 15 findings, most severe first, only findings you confirmed in the code." > docs\review\work\agy-content.log 2>&1
echo EXIT %ERRORLEVEL%>> docs\review\work\agy-content.log
