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
import { PaymentsService } from '../services/payments.service';
import { CreatePaymentDto } from '../dto/create-payment.dto';
import { UpdatePaymentDto } from '../dto/update-payment.dto';
import { PaymentFiltersDto } from '../dto/payment-filters.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Payments')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /**
   * ایجاد پرداخت/دریافت جدید
   * نیاز به مجوز: payment:create
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @RequirePermissions('payment:create')
  @ApiOperation({ summary: 'ایجاد پرداخت/دریافت جدید' })
  @ApiResponse({ status: 201, description: 'پرداخت ایجاد شد' })
  create(
    @Body() createDto: CreatePaymentDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.paymentsService.create(createDto, companyId, userId);
  }

  /**
   * دریافت لیست پرداخت‌ها با فیلتر
   * نیاز به مجوز: payment:view
   */
  @Post('filter')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('payment:view')
  @ApiOperation({ summary: 'دریافت پرداخت‌ها با فیلتر' })
  @ApiResponse({ status: 200, description: 'لیست پرداخت‌ها' })
  async findAll(
    @CurrentCompany() companyId: string,
    @Body() filtersDto: PaymentFiltersDto,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.paymentsService.findAll(companyId, filtersDto, fiscalId);
  }

  /**
   * دریافت پرداخت‌های یک شخص
   * نیاز به مجوز: payment:view
   */
  @Get('party/:partyId')
  @RequirePermissions('payment:view')
  @ApiOperation({ summary: 'دریافت پرداخت‌های یک شخص' })
  @ApiResponse({ status: 200, description: 'لیست پرداخت‌ها' })
  findByParty(
    @Param('partyId') partyId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.paymentsService.findByParty(partyId, companyId);
  }

  /**
   * دریافت پرداخت با شناسه
   * نیاز به مجوز: payment:view
   */
  @Get(':id')
  @RequirePermissions('payment:view')
  @ApiOperation({ summary: 'دریافت پرداخت با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات پرداخت' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.paymentsService.findOne(id, companyId);
  }

  /**
   * دریافت پرداخت بر اساس شناسه سند حسابداری
   * نیاز به مجوز: payment:view
   */
  @Get('journal/:id')
  @RequirePermissions('payment:view')
  @ApiOperation({ summary: 'دریافت پرداخت بر اساس سند حسابداری' })
  @ApiResponse({ status: 200, description: 'اطلاعات پرداخت' })
  findOneByjournalEntryId(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.paymentsService.findOneByjournalEntryId(id, companyId);
  }

  /**
   * دریافت آیتم‌های پرداخت بر اساس شناسه سند
   * نیاز به مجوز: payment:view
   */
  @Get('journal/items/:id')
  @RequirePermissions('payment:view')
  @ApiOperation({ summary: 'دریافت آیتم‌های پرداخت سند' })
  @ApiResponse({ status: 200, description: 'آیتم‌های پرداخت' })
  findjournalItemsByjournalId(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.paymentsService.findPaymentItemsByPaymentId(id, companyId);
  }

  /**
   * تکمیل پرداخت (ثبت در حسابداری)
   * نیاز به مجوز: payment:create
   */
  @Post(':id/complete')
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @RequirePermissions('payment:create')
  @ApiOperation({ summary: 'تکمیل پرداخت (ثبت در حسابداری)' })
  @ApiResponse({ status: 200, description: 'پرداخت تکمیل شد' })
  complete(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.paymentsService.complete(id, companyId, userId);
  }

  /**
   * لغو پرداخت
   * نیاز به مجوز: payment:delete
   */
  @Post(':id/cancel')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('payment:delete')
  @ApiOperation({ summary: 'لغو پرداخت' })
  @ApiResponse({ status: 200, description: 'پرداخت لغو شد' })
  cancel(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.paymentsService.cancel(id, companyId, userId);
  }

  /**
   * به‌روزرسانی پرداخت (فقط در حالت انتظار)
   * نیاز به مجوز: payment:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('payment:update')
  @ApiOperation({ summary: 'به‌روزرسانی پرداخت' })
  @ApiResponse({ status: 200, description: 'پرداخت به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdatePaymentDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.paymentsService.updatePayment(id, updateDto, companyId, userId);
  }

  /**
   * حذف فیزیکی پرداخت
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: payment:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('payment:delete')
  @ApiOperation({ summary: 'حذف فیزیکی پرداخت' })
  @ApiResponse({ status: 200, description: 'پرداخت حذف شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.paymentsService.deletePaymentPhysical(id, companyId, userId);
  }
}