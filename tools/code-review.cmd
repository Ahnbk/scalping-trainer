@echo off
rem Final review (content check + code review in one report) by Antigravity Neon (medium).
rem Claude writes docs\review\work\review-request.md first (diff file, plan, what to check, output file name).
cd /d C:\DATA\cording\scalping-trainer
"%LOCALAPPDATA%\agy\bin\agy.exe" --model gemini-4-neon-medium --mode accept-edits -p "Do not run any shell or terminal command; use only file read, file search and file write tools. Read docs/review/README.md and AGENTS.md and follow them exactly. Do not edit any existing file. Read docs/review/work/review-request.md and do exactly what it says. Read the changed source files to confirm each finding. Create exactly the one report file it names, in Korean." > docs\review\work\agy-code.log 2>&1
echo EXIT %ERRORLEVEL%>> docs\review\work\agy-code.log
