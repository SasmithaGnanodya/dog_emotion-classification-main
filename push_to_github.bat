@echo off
setlocal EnableDelayedExpansion

echo ==========================================
echo  Pushing Code to GitHub
echo ==========================================

REM Check if git is available
where git >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Error: Git is not found in your PATH.
    echo Please install Git or run this script from 'Git Bash' or a Developer Command Prompt.
    pause
    exit /b
)

REM --- Git Configuration Check ---
echo Checking Git configuration...

set "GIT_NAME="
for /f "tokens=*" %%i in ('git config user.name') do set "GIT_NAME=%%i"

if "!GIT_NAME!"=="" (
    echo.
    echo Git user.name is not configured!
    echo Please enter the name you want associated with your commits.
    set /p "NEW_NAME=Enter your Name: "
    git config --global user.name "!NEW_NAME!"
    echo Name set to: !NEW_NAME!
)

set "GIT_EMAIL="
for /f "tokens=*" %%i in ('git config user.email') do set "GIT_EMAIL=%%i"

if "!GIT_EMAIL!"=="" (
    echo.
    echo Git user.email is not configured!
    echo Please enter the email you want associated with your commits.
    set /p "NEW_EMAIL=Enter your Email: "
    git config --global user.email "!NEW_EMAIL!"
    echo Email set to: !NEW_EMAIL!
)
REM -------------------------------

echo.
echo Adding all files to staging...
git add .

echo Committing changes...
git commit -m "Update emotion classification project"

echo Configuring remote repository...
git remote remove origin 2>nul
git remote add origin https://github.com/SasmithaGnanodya/emotion-classification.git

echo Renaming branch to main...
git branch -M main

echo Pushing to GitHub...
echo (You may be asked to sign in to GitHub in a browser or enter credentials)
git push -u origin main

echo.
echo ==========================================
echo  Operation Complete
echo ==========================================
pause
