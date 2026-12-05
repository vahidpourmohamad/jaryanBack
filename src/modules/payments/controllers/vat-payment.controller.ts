// src/modules/payment/controllers/vat-payment.controller.ts

import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiHeader,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';



import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { PaymentsService } from '../services/payments.service';
import { PayVatDto } from '../dto/pay-vat.dto';
import { ListVatPaymentsQueryDto } from '../dto/list-vat-payments-query.dto';
import { UpdateVatPaymentDto } from '../dto/update-vat-payment.dto';
import { DeleteVatPaymentDto } from '../dto/delete-vat-payment.dto';

@ApiTags('VAT Payment')
@ApiBearerAuth()
@ApiHeader({
    name: 'X-Company-ID',
    required: true,
    description: 'Company ID for multi-tenancy',
})
@Controller('payment/vat')
export class VatPaymentController {
    constructor(private readonly paymentService: PaymentsService) {}

    // ============================================================
    // 1. پرداخت
    // ============================================================
    @Post('pay')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payment:vat')
    @ApiOperation({
        summary: 'پرداخت مالیات بر ارزش افزوده',
        description:
            'پرداخت بدهی VAT از یک حساب بانکی. مازاد بر بدهی به اعتبار منتقل می‌شود.',
    })
    @ApiResponse({ status: 201, description: 'پرداخت ثبت شد' })
    pay(
        @Body() dto: PayVatDto,
        @CurrentCompany() companyId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.paymentService.payVat(companyId, userId, dto);
    }

    // ============================================================
    // 2. لیست پرداخت‌ها
    // ============================================================
    @Get('list')
    @Roles('ADMIN', 'ACCOUNTANT', 'HR')
    @RequirePermissions('payment:view')
    @ApiOperation({ summary: 'لیست پرداخت‌های VAT با صفحه‌بندی' })
    @ApiResponse({ status: 200, description: 'لیست پرداخت‌ها' })
    list(
        @Query() query: ListVatPaymentsQueryDto,
        @CurrentCompany() companyId: string,
    ) {
        return this.paymentService.listVatPayments(companyId, query);
    }

    // ============================================================
    // 3. مانده فعلی
    // ============================================================
    @Get('balance')
    @Roles('ADMIN', 'ACCOUNTANT', 'HR')
    @RequirePermissions('payment:view')
    @ApiOperation({ summary: 'مانده فعلی VAT (بدهی/اعتبار/خالص)' })
    @ApiResponse({ status: 200, description: 'مانده' })
    getBalance(@CurrentCompany() companyId: string) {
        return this.paymentService.getVatBalance(companyId);
    }

    // ============================================================
    // 4. جزئیات یک پرداخت
    // ============================================================
    @Get(':id')
    @Roles('ADMIN', 'ACCOUNTANT', 'HR')
    @RequirePermissions('payment:view')
    @ApiOperation({ summary: 'جزئیات یک پرداخت VAT' })
    @ApiResponse({ status: 200, description: 'جزئیات پرداخت' })
    getDetail(
        @Param('id') vatPaymentId: string,
        @CurrentCompany() companyId: string,
    ) {
        return this.paymentService.getVatPaymentDetail(vatPaymentId, companyId);
    }

    // ============================================================
    // 5. ویرایش
    // ============================================================
    @Patch(':id')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payment:vat')
    @ApiOperation({
        summary: 'ویرایش پرداخت VAT',
        description:
            'سند قبلی برگشت شده و سند جدید با مبلغ ویرایش‌شده ثبت می‌شود.',
    })
    @ApiResponse({ status: 200, description: 'ویرایش انجام شد' })
    update(
        @Param('id') vatPaymentId: string,
        @Body() dto: UpdateVatPaymentDto,
        @CurrentCompany() companyId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.paymentService.updateVatPayment(
            companyId,
            userId,
            vatPaymentId,
            dto,
        );
    }

    // ============================================================
    // 6. حذف
    // ============================================================
    @Delete(':id')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('payment:vat')
    @ApiOperation({
        summary: 'حذف پرداخت VAT',
        description:
            'سند معکوس ثبت شده و پرداخت غیرفعال می‌شود. رکورد برای audit باقی می‌ماند.',
    })
    @ApiResponse({ status: 200, description: 'حذف انجام شد' })
    delete(
        @Param('id') vatPaymentId: string,
        @Body() dto: DeleteVatPaymentDto,
        @CurrentCompany() companyId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.paymentService.deleteVatPayment(
            companyId,
            userId,
            vatPaymentId,
            dto,
        );
    }
}