import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { FiscalPeriodsService } from '../services/fiscal-periods.service';
import { CreateFiscalPeriodDto } from '../dto/create-fiscal-period.dto';
import { UpdateFiscalPeriodDto } from '../dto/update-fiscal-period.dto';
import { CloseFiscalYearDto } from '../dto/close-fiscal-period.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Fiscal Periods')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('fiscal-periods')
export class FiscalPeriodsController {
  constructor(private readonly fiscalPeriodsService: FiscalPeriodsService) {}

  /**
   * ایجاد دوره مالی جدید
   * ADMIN و ACCOUNTANT می‌توانند دوره مالی بسازند
   * نیاز به مجوز: settings:financial یا مشابه
   */
  @Post()
  // @Roles('ADMIN', 'ACCOUNTANT')
  // @RequirePermissions('settings:financial')
  @ApiOperation({ summary: 'ایجاد دوره مالی جدید' })
  @ApiResponse({ status: 201, description: 'دوره مالی با موفقیت ایجاد شد' })
  create(
    @Body() createDto: CreateFiscalPeriodDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.fiscalPeriodsService.create(createDto, companyId, userId);
  }

  /**
   * دریافت لیست همه دوره‌های مالی شرکت
   * همه کاربران عضو شرکت می‌توانند دوره‌ها را ببینند
   */
  @Get()
  @ApiOperation({ summary: 'دریافت لیست دوره‌های مالی' })
  @ApiResponse({ status: 200, description: 'لیست دوره‌های مالی' })
  findAll(@CurrentCompany() companyId: string) {
    return this.fiscalPeriodsService.findAll(companyId);
  }

  /**
   * دریافت دوره مالی جاری
   * همه کاربران عضو شرکت می‌توانند دوره جاری را ببینند
   */
  @Get('current')
  @ApiOperation({ summary: 'دریافت دوره مالی جاری' })
  @ApiResponse({ status: 200, description: 'دوره مالی جاری' })
  getCurrent(@CurrentCompany() companyId: string) {
    return this.fiscalPeriodsService.getCurrentPeriod(companyId);
  }

  /**
   * دریافت یک دوره مالی با شناسه
   * همه کاربران عضو شرکت می‌توانند دوره را ببینند
   */
  @Get(':id')
  @ApiOperation({ summary: 'دریافت دوره مالی با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات دوره مالی' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.fiscalPeriodsService.findOne(id, companyId);
  }

  /**
   * به‌روزرسانی دوره مالی
   * ADMIN و ACCOUNTANT می‌توانند دوره را ویرایش کنند
   * نیاز به مجوز: settings:financial
   */
  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('settings:financial')
  @ApiOperation({ summary: 'به‌روزرسانی دوره مالی' })
  @ApiResponse({ status: 200, description: 'دوره مالی به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateFiscalPeriodDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.fiscalPeriodsService.update(id, updateDto, companyId, userId);
  }

  /**
   * دریافت گزارش مغایرت‌گیری دوره مالی
   * ADMIN و ACCOUNTANT می‌توانند گزارش را دریافت کنند
   * نیاز به مجوز: report:balance_sheet یا مشابه
   */
  @Post('reconciliation')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('report:balance_sheet')
  @ApiOperation({ summary: 'دریافت گزارش مغایرت‌گیری دوره مالی' })
  @ApiResponse({ status: 200, description: 'گزارش مغایرت‌گیری' })
  getReconciliation(
    @CurrentFisical() fisicalPeriodId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.fiscalPeriodsService.getReconciliationReport(
      companyId,
      fisicalPeriodId,
    );
  }

  /**
   * بستن سال مالی
   * ADMIN و ACCOUNTANT می‌توانند سال مالی را ببندند
   * نیاز به مجوز: fiscal_year_close:create
   */
  @Post('close')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('fiscal_year_close:create')
  @ApiOperation({ summary: 'بستن سال مالی' })
  @ApiResponse({ status: 200, description: 'سال مالی بسته شد' })
  closeFiscalYear(
    @CurrentFisical() fisicalPeriodId: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CloseFiscalYearDto,
  ) {
    return this.fiscalPeriodsService.closeFiscalYear(
    dto,companyId,fisicalPeriodId,userId
  );
  }

  /**
   * ایجاد نمودار حساب‌های پیش‌فرض حسابداری
   * ADMIN و ACCOUNTANT می‌توانند نمودار حساب بسازند
   * نیاز به مجوز: account:create
   */
  @Post('ccmp')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('account:create')
  @ApiOperation({ summary: 'ایجاد نمودار حساب‌های پیش‌فرض' })
  @ApiResponse({ status: 200, description: 'نمودار حساب‌ها ایجاد شد' })
  createDefualtAccountingCharts(
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.fiscalPeriodsService.createDefualtAccountsChart(
      companyId,
      userId,
    );
  }

  /**
   * غیرفعال‌سازی دوره مالی (حذف نرم)
   * فقط ADMIN می‌تواند دوره را غیرفعال کند
   * نیاز به مجوز: settings:financial
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('settings:financial')
  @ApiOperation({ summary: 'غیرفعال‌سازی دوره مالی (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'دوره مالی غیرفعال شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.fiscalPeriodsService.remove(id, companyId, userId);
  }
}