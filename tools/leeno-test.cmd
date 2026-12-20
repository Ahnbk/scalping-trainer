@echo off
rem Neon test: can it watch a YouTube video (screen + speech) directly?
cd /d C:\DATA\cording\scalping-trainer
"%LOCALAPPDATA%\agy\bin\agy.exe" --model gemini-4-neon-medium --mode accept-edits -p "Do not run any shell or terminal command. Watch this YouTube video directly with whatever video or YouTube understanding ability you have: https://www.youtube.com/watch?v=_xaUy1UdomM . Then create exactly one new file docs/review/work/leeno/test-_xaUy1UdomM.md in Korean with: (1) first line: how you accessed it (watched video frames / transcript only / title only / could not access) - be honest, do not guess; (2) 5 key moments with timestamps; for each, describe what is visible on the trading screen (order book numbers, chart shape, trade tape) and what the trader says and does (buy/sell/wait and why). If you cannot see the screen, say so plainly." > docs\review\work\agy-leeno-test.log 2>&1
echo EXIT %ERRORLEVEL%>> docs\review\work\agy-leeno-test.log
