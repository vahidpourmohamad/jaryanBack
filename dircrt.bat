@echo off
echo Creating Audit Module Structure...

set BASE_PATH=src\modules\audit

REM Create directories
mkdir %BASE_PATH% 2>nul
mkdir %BASE_PATH%\entities 2>nul
mkdir %BASE_PATH%\dto 2>nul
mkdir %BASE_PATH%\controllers 2>nul
mkdir %BASE_PATH%\services 2>nul
mkdir %BASE_PATH%\decorators 2>nul
mkdir %BASE_PATH%\interceptors 2>nul
mkdir %BASE_PATH%\subscribers 2>nul

REM Create module file
type nul > %BASE_PATH%\audit.module.ts 2>nul

REM Create entity files
type nul > %BASE_PATH%\entities\audit-log.entity.ts 2>nul

REM Create DTO files
type nul > %BASE_PATH%\dto\audit-filters.dto.ts 2>nul
type nul > %BASE_PATH%\dto\audit-statistics.dto.ts 2>nul

REM Create controller files
type nul > %BASE_PATH%\controllers\audit-logs.controller.ts 2>nul

REM Create service files
type nul > %BASE_PATH%\services\audit-logs.service.ts 2>nul

REM Create decorator files
type nul > %BASE_PATH%\decorators\audit.decorator.ts 2>nul

REM Create interceptor files
type nul > %BASE_PATH%\interceptors\audit.interceptor.ts 2>nul

REM Create subscriber files
type nul > %BASE_PATH%\subscribers\audit.subscriber.ts 2>nul

echo.
echo ✅ Audit module structure created successfully!
echo.
echo 📁 Location: %BASE_PATH%
echo.
echo 📊 Summary:
echo    - 1 module file
echo    - 1 entity file
echo    - 2 DTO files
echo    - 1 controller file
echo    - 1 service file
echo    - 1 decorator file
echo    - 1 interceptor file
echo    - 1 subscriber file
echo.
echo Total: 9 files created
pause