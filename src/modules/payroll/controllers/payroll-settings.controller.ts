import { Controller, Get, Put, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiHeader, ApiOperation } from '@nestjs/swagger';
import { PayrollSettingsService } from '../services/payroll-settings.service';
import { UpdateSettingsDto } from '../dto/update-settings.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Payroll Settings V2')
@ApiBearerAuth()
@ApiHeader({ name: 'X-Company-ID', required: true })
@Controller('payroll/v2/settings')
export class PayrollSettingsController {
    constructor(private readonly service: PayrollSettingsService) {}

    @Get()
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payroll:view')
    @ApiOperation({ summary: 'دریافت تنظیمات حقوق' })
    getSettings(
        @CurrentCompany() companyId: string,
        @CurrentFisical() fiscalPeriodId: string,
    ) {
        return this.service.getSettings(companyId, fiscalPeriodId);
    }

    @Put()
    @Roles('ADMIN')
    @RequirePermissions('payroll:update')
    @ApiOperation({ summary: 'به‌روزرسانی تنظیمات حقوق' })
    updateSettings(
        @Body() dto: UpdateSettingsDto,
        @CurrentCompany() companyId: string,
        @CurrentFisical() fiscalPeriodId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.updateSettings(companyId, fiscalPeriodId, dto, userId);
    }

    @Get('seniority')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payroll:view')
    @ApiOperation({ summary: 'دریافت جدول پایه سنوات' })
    getSeniorityTable(
        @CurrentCompany() companyId: string,
        @CurrentFisical() fiscalPeriodId: string,
    ) {
        return this.service.getSeniorityTable(companyId, fiscalPeriodId);
    }
}