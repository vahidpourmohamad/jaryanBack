import {
    Controller, Get, Post, Body, Param, Put, Delete,
    Patch,
    Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiHeader, ApiOperation } from '@nestjs/swagger';
import { PayrollPeriodService } from '../services/payroll-period.service';
import { CreatePeriodDto } from '../dto/create-period.dto';
import { CalculatePeriodDto } from '../dto/calculate-period.dto';
import { UpdateSlipDto } from '../dto/update-slip.dto';
import { FinalizePeriodDto } from '../dto/finalize-period.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { EditSlipDto } from '../dto/edit-slip.dto';

@ApiTags('Payroll Periods V2')
@ApiBearerAuth()
@ApiHeader({ name: 'X-Company-ID', required: true })
@Controller('payroll/v2/periods')
export class PayrollPeriodController {
    constructor(private readonly service: PayrollPeriodService) {}

    @Post()
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payroll:create')
    @ApiOperation({ summary: 'ایجاد دوره حقوقی جدید' })
    create(
        @Body() dto: CreatePeriodDto,
        @CurrentCompany() companyId: string,
        @CurrentFisical() fiscalPeriodId:string,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.createPeriod(companyId, dto, userId,fiscalPeriodId);
    }

    @Get()
    @Roles('ADMIN', 'ACCOUNTANT', 'HR')
    @RequirePermissions('payroll:view')
    @ApiOperation({ summary: 'لیست دوره‌های حقوقی' })
    findAll(
        @CurrentCompany() companyId: string,
        @CurrentFisical() fiscalPeriodId: string,
    ) {
        return this.service.findAllPeriods(companyId, fiscalPeriodId);
    }

    @Get(':id')
    @Roles('ADMIN', 'ACCOUNTANT', 'HR')
    @RequirePermissions('payroll:view')
    @ApiOperation({ summary: 'جزئیات یک دوره' })
    findOne(
        @Param('id') id: string,
        @CurrentCompany() companyId: string,
    ) {
        return this.service.findPeriodById(id, companyId);
    }

    @Post(':id/calculate')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payroll:create')
    @ApiOperation({ summary: 'محاسبه گروهی فیش‌ها' })
    calculate(
        @Param('id') id: string,
        @Body() dto: CalculatePeriodDto,
        @CurrentCompany() companyId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.calculatePeriod(companyId, id, dto, userId);
    }

    @Post('slips/:slipId/calculate')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payroll:create')
    @ApiOperation({ summary: 'محاسبه یک فیش' })
    calculateSlip(
        @Param('slipId') slipId: string,
        @CurrentCompany() companyId: string,
    ) {
        return this.service.calculateSingleSlip(slipId, companyId);
    }

    @Put('slips/:slipId')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payroll:update')
    @ApiOperation({ summary: 'ویرایش کارکرد یک فیش' })
    updateSlip(
        @Param('slipId') slipId: string,
        @Body() dto: UpdateSlipDto,
        @CurrentCompany() companyId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.updateSlip(slipId, companyId, dto, userId);
    }

    @Post(':id/add-employee')
    @Roles('ADMIN', 'HR')
    @RequirePermissions('payroll:update')
    @ApiOperation({ summary: 'افزودن کارمند به دوره' })
    addEmployee(
        @Param('id') periodId: string,
        @Body() body: { employee_id: string },
        @CurrentCompany() companyId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.addEmployee(companyId, periodId, body.employee_id, userId);
    }

    @Delete(':id/remove-employee/:employeeId')
    @Roles('ADMIN', 'HR')
    @RequirePermissions('payroll:update')
    @ApiOperation({ summary: 'حذف کارمند از دوره' })
    removeEmployee(
        @Param('id') periodId: string,
        @Param('employeeId') employeeId: string,
        @CurrentCompany() companyId: string,
    ) {
        return this.service.removeEmployee(companyId, periodId, employeeId);
    }

    @Post(':id/finalize')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payroll:create')
    @ApiOperation({ summary: 'نهایی‌سازی دوره' })
    finalize(
        @Param('id') periodId: string,
        @Body() dto: FinalizePeriodDto,
        @CurrentCompany() companyId: string,
        @CurrentUser('id') userId: string,
        @CurrentFisical() fiscalPeriodId: string,
    ) {
        return this.service.finalizePeriod(companyId, periodId, dto, userId, fiscalPeriodId);
    }
    // src/modules/payroll/controllers/payroll-period.controller.ts

// ─── تغییر وضعیت بیمه دوره ───
@Patch(':id/insurance')
@Roles('ADMIN', 'ACCOUNTANT')
@RequirePermissions('payroll:update')
toggleInsurance(
    @Param('id') periodId: string,
    @Body() dto: { insurance_enabled: boolean },
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
) {
    return this.service.togglePeriodInsurance(
        periodId, dto.insurance_enabled, companyId, userId);
}

// ─── حذف دوره (خودکار با سند معکوس) ───
@Delete(':id')
@Roles('ADMIN')
@RequirePermissions('payroll:delete')
deletePeriod(
    @Param('id') periodId: string,
    @Query('reason') reason: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
) {
    return this.service.deletePeriod(periodId, companyId, userId, reason);
}

// ─── ویرایش فیش + بازسازی سند ───
@Put('slips/:slipId/edit')
@Roles('ADMIN', 'ACCOUNTANT')
@RequirePermissions('payroll:update')
editSlip(
    @Param('slipId') slipId: string,
    @Body() dto: EditSlipDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
) {
    return this.service.editSlip(slipId, dto, companyId, userId);
}
}