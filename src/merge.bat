@echo off
setlocal enabledelayedexpansion

set OUTPUT_FILE=merged-entity.ts
set COUNTER=0

if exist %OUTPUT_FILE% del %OUTPUT_FILE%

echo ======================================== > %OUTPUT_FILE%
echo فایل合并 تمام Entity ها >> %OUTPUT_FILE%
echo تاریخ: %date% %time% >> %OUTPUT_FILE%
echo ======================================== >> %OUTPUT_FILE%
echo. >> %OUTPUT_FILE%

for /r %%f in (*.entity.ts) do (
    set /a COUNTER+=1
    echo. >> %OUTPUT_FILE%
    echo // ======================================== >> %OUTPUT_FILE%
    echo // فایل شماره !COUNTER!: %%f >> %OUTPUT_FILE%
    echo // ======================================== >> %OUTPUT_FILE%
    echo. >> %OUTPUT_FILE%
    type "%%f" >> %OUTPUT_FILE%
    echo. >> %OUTPUT_FILE%
)

echo. >> %OUTPUT_FILE%
echo ======================================== >> %OUTPUT_FILE%
echo تعداد کل فایل‌های合并 شده: !COUNTER! >> %OUTPUT_FILE%
echo ======================================== >> %OUTPUT_FILE%

echo.
echo ✅ تعداد %COUNTER% فایل .entity.ts در %OUTPUT_FILE%合并 شدند.
pause