@echo off
rem Ask Antigravity Neon (medium) to compare app content with the source YouTube channels.
cd /d C:\DATA\cording\scalping-trainer
"%LOCALAPPDATA%\agy\bin\agy.exe" --model gemini-4-neon-medium --mode accept-edits -p "Do not run any shell or terminal command. You may use web search and web page reading tools, plus file read, file search and file write tools. Read docs/review/work/yt-request.md and do exactly what it says. Create only the one file it names." > docs\review\work\agy-yt.log 2>&1
echo EXIT %ERRORLEVEL%>> docs\review\work\agy-yt.log
