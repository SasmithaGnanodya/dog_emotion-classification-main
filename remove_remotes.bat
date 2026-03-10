@echo off
echo ==========================================
echo  Removing Git Remotes
echo ==========================================

REM Check if git is available
where git >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Error: Git is not found in your PATH.
    echo Please install Git or run this script from 'Git Bash'.
    pause
    exit /b
)

echo Removing 'origin' remote...
git remote remove origin

echo.
echo Checking for remaining remotes...
git remote -v

echo.
echo ==========================================
echo  Operation Complete
echo ==========================================
pause
