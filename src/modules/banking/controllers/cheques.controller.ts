import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { ChequesService } from '../services/cheques.service';
import { CreateChequeDto } from '../dto/create-cheque.dto';
import { UpdateChequeDto } from '../dto/update-cheque.dto';
import { ChequeFiltersDto } from '../dto/cheque-filters.dto';
import { ChequeOperationDto } from '../dto/cheque-operation.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Cheques')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('cheques')
export class ChequesController {
  constructor(private readonly chequesService: ChequesService) {}

  // ==================== مسیرهای ثابت (GET) ====================

  /**
   * دریافت چک‌های سررسید شده
   * نیاز به مجوز: cheques:view
   */
  @Get('due')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت چک‌های سررسید شده' })
  @ApiResponse({ status: 200, description: 'لیست چک‌های سررسید شده' })
  getDueCheques(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalId: string,
    @Query('asOfDate') asOfDate?: string,
  ) {
    return this.chequesService.getDueCheques(
      companyId,
      fiscalId,
      asOfDate ? new Date(asOfDate) : undefined,
    );
  }

  /**
   * دریافت محدوده دسته چک
   * نیاز به مجوز: cheques:view
   */
  @Get('chequebook')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت محدوده دسته چک' })
  @ApiQuery({ name: 'startNumber', required: true })
  @ApiQuery({ name: 'endNumber', required: true })
  @ApiResponse({ status: 200, description: 'محدوده دسته چک' })
  getChequeBook(
    @CurrentCompany() companyId: string,
    @Query('startNumber') startNumber: string,
    @Query('endNumber') endNumber: string,
  ) {
    return this.chequesService.getChequeBook(companyId, startNumber, endNumber);
  }

  /**
   * دریافت گزارش چک‌ها بر اساس بازه تاریخ
   * نیاز به مجوز: cheques:view
   */
  @Get('report')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت گزارش چک‌ها' })
  @ApiQuery({ name: 'startDate', required: true, description: 'تاریخ شروع (میلادی)' })
  @ApiQuery({ name: 'endDate', required: true, description: 'تاریخ پایان (میلادی)' })
  @ApiResponse({ status: 200, description: 'گزارش چک‌ها' })
  async getChequeReport(
    @CurrentCompany() companyId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.chequesService.getChequeReport(
      companyId,
      new Date(startDate),
      new Date(endDate),
      fiscalId,
    );
  }

  /**
   * دریافت آمار چک‌ها بر اساس وضعیت
   * نیاز به مجوز: cheques:view
   */
  @Get('statistics')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت آمار چک‌ها' })
  @ApiResponse({ status: 200, description: 'آمار چک‌ها' })
  async getChequeStatistics(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.chequesService.getChequeStatistics(companyId, fiscalId);
  }

  /**
   * دریافت چک‌های در انتظار
   * نیاز به مجوز: cheques:view
   */
  @Get('pending')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت چک‌های در انتظار' })
  @ApiResponse({ status: 200, description: 'لیست چک‌های در انتظار' })
  async getPendingCheques(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.chequesService.getPendingCheques(companyId, fiscalId);
  }

  /**
   * دریافت چک‌های آماده انتقال
   * نیاز به مجوز: cheques:view
   */
  @Get('ReadyToTransfer')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت چک‌های آماده انتقال' })
  @ApiResponse({ status: 200, description: 'لیست چک‌های آماده انتقال' })
  async getChequesReadyToTransfer(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.chequesService.getChequesReadyToTransfer(companyId, fiscalId);
  }

  // ==================== مسیرهای با پارامتر در PATH (GET) ====================

  /**
   * دریافت چک‌ها بر اساس پرداخت‌کننده
   * نیاز به مجوز: cheques:view
   */
  @Get('payer/:payerId')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت چک‌ها بر اساس پرداخت‌کننده' })
  @ApiResponse({ status: 200, description: 'لیست چک‌ها' })
  findByPayer(
    @Param('payerId') payerId: string,
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.chequesService.findByPayer(payerId, companyId, fiscalId);
  }

  /**
   * دریافت چک‌ها بر اساس دریافت‌کننده
   * نیاز به مجوز: cheques:view
   */
  @Get('receiver/:receiverId')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت چک‌ها بر اساس دریافت‌کننده' })
  @ApiResponse({ status: 200, description: 'لیست چک‌ها' })
  findByReceiver(
    @Param('receiverId') receiverId: string,
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.chequesService.findByReceiver(receiverId, companyId, fiscalId);
  }

  /**
   * دریافت چک‌ها بر اساس حساب بانکی
   * نیاز به مجوز: cheques:view
   */
  @Get('bank-account/:bankAccountId')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت چک‌ها بر اساس حساب بانکی' })
  @ApiResponse({ status: 200, description: 'لیست چک‌ها' })
  async findByBankAccount(
    @Param('bankAccountId') bankAccountId: string,
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.chequesService.findByBankAccount(
      bankAccountId,
      companyId,
      fiscalId,
    );
  }

  // ==================== مسیرهای با پارامتر ID ====================

  /**
   * دریافت وضعیت چک
   * نیاز به مجوز: cheques:view
   */
  @Get(':id/status')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت وضعیت چک' })
  @ApiResponse({ status: 200, description: 'وضعیت چک' })
  async getChequeStatus(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.chequesService.getChequeStatus(id, companyId);
  }

  /**
   * دریافت چک با شناسه
   * نیاز به مجوز: cheques:view
   */
  @Get(':id')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت چک با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات چک' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.chequesService.findOne(id, companyId);
  }

  // ==================== مسیرهای POST ====================

  /**
   * ایجاد چک جدید
   * نیاز به مجوز: cheques:create
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @RequirePermissions('cheques:create')
  @ApiOperation({ summary: 'ایجاد چک جدید' })
  @ApiResponse({ status: 201, description: 'چک ایجاد شد' })
  create(
    @Body() createDto: CreateChequeDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chequesService.create(createDto, companyId, userId);
  }

  /**
   * دریافت لیست چک‌ها با فیلتر
   * نیاز به مجوز: cheques:view
   */
  @Post('filter')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'دریافت چک‌ها با فیلتر' })
  @ApiResponse({ status: 200, description: 'لیست چک‌ها' })
  async findAll(
    @CurrentCompany() companyId: string,
    @Body() filtersDto: ChequeFiltersDto,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.chequesService.findAll(companyId, filtersDto, fiscalId);
  }

  /**
   * پردازش عملیات چک (وصول/عودت/برگشت)
   * نیاز به مجوز: cheques:clear
   */
  @Post('process')
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @RequirePermissions('cheques:clear')
  @ApiOperation({
    summary: 'پردازش عملیات چک',
    description: 'انجام عملیات روی چک شامل پاس شدن، عودت و برگشت',
  })
  @ApiResponse({ status: 200, description: 'عملیات با موفقیت انجام شد' })
  @ApiResponse({ status: 400, description: 'خطا در پردازش چک' })
  async processChequeOperation(
    @Body() operationDto: ChequeOperationDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chequesService.processChequeOperation(
      operationDto,
      companyId,
      userId,
    );
  }

  // ==================== مسیرهای POST با پارامتر ID ====================

  /**
   * وصول چک
   * نیاز به مجوز: cheques:clear
   */
  @Post(':id/clear')
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @RequirePermissions('cheques:clear')
  @ApiOperation({ summary: 'وصول چک' })
  @ApiResponse({ status: 200, description: 'چک وصول شد' })
  clear(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chequesService.clearCheque(id, companyId, userId);
  }

  /**
   * برگشت چک
   * نیاز به مجوز: cheques:clear
   */
  @Post(':id/bounce')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('cheques:clear')
  @ApiOperation({ summary: 'برگشت چک' })
  @ApiResponse({ status: 200, description: 'چک برگشت خورد' })
  bounce(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chequesService.bounceCheque(id, companyId, userId, reason);
  }

  /**
   * لغو چک
   * نیاز به مجوز: cheques:delete
   */
  @Post(':id/cancel')
  @Roles('ADMIN')
  @RequirePermissions('cheques:delete')
  @ApiOperation({ summary: 'لغو چک' })
  @ApiResponse({ status: 200, description: 'چک لغو شد' })
  cancel(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chequesService.cancelCheque(id, companyId, userId);
  }

  // ==================== مسیرهای PATCH و DELETE ====================

  /**
   * به‌روزرسانی چک
   * نیاز به مجوز: cheques:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('cheques:update')
  @ApiOperation({ summary: 'به‌روزرسانی چک' })
  @ApiResponse({ status: 200, description: 'چک به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateChequeDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chequesService.update(id, updateDto, companyId, userId);
  }

  /**
   * غیرفعال‌سازی چک (حذف نرم)
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: cheques:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('cheques:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی چک (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'چک غیرفعال شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chequesService.remove(id, companyId, userId);
  }
}