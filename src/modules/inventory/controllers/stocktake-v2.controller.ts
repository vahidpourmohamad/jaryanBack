// src/modules/inventory/controllers/stocktake-v2.controller.ts

import {
    Controller, Get, Post, Put, Body, Param, Query,
} from '@nestjs/common';
import {
    ApiTags, ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiQuery,
} from '@nestjs/swagger';

import { StocktakeV2Service } from '../services/stocktake-v2.service';
import { CreateStocktakeSessionDto } from '../dto/stocktake-v2/create-stocktake-session.dto';
import { UpdateStocktakeItemDto } from '../dto/stocktake-v2/update-item.dto';
import { BulkUpdateStocktakeDto } from '../dto/stocktake-v2/bulk-update.dto';
import { ReviewStocktakeDto } from '../dto/stocktake-v2/review-item.dto';
import { ApplyStocktakeDto } from '../dto/stocktake-v2/apply-stocktake.dto';

import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Stocktake V2')
@ApiBearerAuth()
@ApiHeader({ name: 'X-Company-ID', required: true })
@Controller('inventory/v2/stocktake')
export class StocktakeV2Controller {
    constructor(private readonly service: StocktakeV2Service) {}

    // ============================================================
    // ایجاد جلسه
    // ============================================================
    @Post('sessions')
    @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
    @RequirePermissions('inventory:adjust')
    @ApiOperation({ summary: 'ایجاد جلسه انبارگردانی جدید' })
    @ApiResponse({ status: 201 })
    createSession(
        @Body() dto: CreateStocktakeSessionDto,
        @CurrentCompany() companyId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.createSession(companyId, userId, dto);
    }

    // ============================================================
    // لیست جلسات
    // ============================================================
    @Get('sessions')
    @RequirePermissions('inventory:view')
    @ApiOperation({ summary: 'لیست جلسات انبارگردانی' })
    @ApiQuery({ name: 'warehouse_id', required: false })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'page_size', required: false })
    listSessions(
        @CurrentCompany() companyId: string,
        @Query('warehouse_id') warehouseId?: string,
        @Query('status') status?: string,
        @Query('page') page?: string,
        @Query('page_size') pageSize?: string,
    ) {
        return this.service.listSessions(
            companyId,
            warehouseId,
            status,
            Number(page) || 1,
            Number(pageSize) || 20,
        );
    }

    // ============================================================
    // جزئیات جلسه
    // ============================================================
    @Get('sessions/:id')
    @RequirePermissions('inventory:view')
    @ApiOperation({ summary: 'جزئیات کامل جلسه' })
    getSession(
        @Param('id') sessionId: string,
        @CurrentCompany() companyId: string,
    ) {
        return this.service.getSession(sessionId, companyId);
    }

    // ============================================================
    // شروع شمارش
    // ============================================================
    @Post('sessions/:id/start')
    @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
    @RequirePermissions('inventory:adjust')
    @ApiOperation({ summary: 'شروع شمارش' })
    startCounting(
        @Param('id') sessionId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.startCounting(sessionId, userId);
    }

    // ============================================================
    // به‌روزرسانی قلم
    // ============================================================
    @Put('sessions/:id/items')
    @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
    @RequirePermissions('inventory:adjust')
    @ApiOperation({ summary: 'ثبت/ویرایش شمارش یک قلم' })
    updateItem(
        @Param('id') sessionId: string,
        @Body() dto: UpdateStocktakeItemDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.updateItem(sessionId, dto, userId);
    }

    // ============================================================
    // Bulk Update
    // ============================================================
    @Post('sessions/:id/items/bulk')
    @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
    @RequirePermissions('inventory:adjust')
    @ApiOperation({ summary: 'به‌روزرسانی گروهی اقلام (Excel Import)' })
    bulkUpdate(
        @Param('id') sessionId: string,
        @Body() dto: BulkUpdateStocktakeDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.bulkUpdateItems(sessionId, dto, userId);
    }

    // ============================================================
    // پایان شمارش
    // ============================================================
    @Post('sessions/:id/finalize-counting')
    @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
    @RequirePermissions('inventory:adjust')
    @ApiOperation({ summary: 'پایان شمارش → مرحله بازبینی' })
    finalizeCounting(
        @Param('id') sessionId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.finalizeCounting(sessionId, userId);
    }

    // ============================================================
    // بازبینی
    // ============================================================
    @Put('sessions/:id/review')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('inventory:adjust')
    @ApiOperation({ summary: 'بازبینی و تعیین Reason Code' })
    reviewItems(
        @Param('id') sessionId: string,
        @Body() dto: ReviewStocktakeDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.reviewItems(sessionId, dto, userId);
    }

    // ============================================================
    // تأیید
    // ============================================================
    @Post('sessions/:id/approve')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('inventory:adjust')
    @ApiOperation({ summary: 'تأیید جلسه' })
    approveSession(
        @Param('id') sessionId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.approveSession(sessionId, userId);
    }

    // ============================================================
    // اعمال نهایی
    // ============================================================
    @Post('sessions/:id/apply')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('inventory:adjust')
    @ApiOperation({ summary: 'اعمال نهایی (ایجاد سند حسابداری)' })
    applySession(
        @Param('id') sessionId: string,
        @Body() dto: ApplyStocktakeDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.service.applySession(sessionId, userId, dto);
    }

    // ============================================================
    // لغو
    // ============================================================
    @Post('sessions/:id/cancel')
    @Roles('ADMIN', 'ACCOUNTANT')
    @RequirePermissions('inventory:adjust')
    @ApiOperation({ summary: 'لغو جلسه' })
    cancelSession(
        @Param('id') sessionId: string,
        @Body() body: { reason?: string },
        @CurrentUser('id') userId: string,
    ) {
        return this.service.cancelSession(sessionId, userId, body?.reason);
    }

    // ============================================================
    // Reason Codes
    // ============================================================
    @Get('reason-codes')
    @RequirePermissions('inventory:view')
    @ApiOperation({ summary: 'دریافت کدهای دلیل اختلاف' })
    getReasonCodes(@CurrentCompany() companyId: string) {
        return this.service.getReasonCodes(companyId);
    }
}