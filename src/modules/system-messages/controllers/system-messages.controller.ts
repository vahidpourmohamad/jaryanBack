// src/modules/system-messages/controllers/system-messages.controller.ts

import {
  Controller, Get, Post, Body, Param, Query,
  ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiOperation, ApiParam,
  ApiResponse, ApiHeader,
} from '@nestjs/swagger';

import { SystemMessagesService } from '../services/system-messages.service';
import { SystemMessageFiltersDto } from '../dto/system-message-filters.dto';
import { SystemMessageResponseDto } from '../dto/system-message-response.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';

import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentCompany } from 'src/common/decorators/company.decorator';

/**
 * کنترلر پیام‌های سیستمی.
 *
 * این ماژول company-scoped است: هدر `X-Company-ID` الزامی است.
 * پیام‌ها توسط سیستم (cron/trigger) ساخته می‌شوند؛
 * کاربر فقط می‌خواند، می‌بیند و «خوانده شد» می‌زند.
 */
@ApiTags('System Messages')
@ApiBearerAuth()
@ApiHeader({ name: 'X-Company-ID', required: true })
@Controller('system-messages')
export class SystemMessagesController {
  constructor(private readonly service: SystemMessagesService) {}

  // ===========================================================================
  // LIST — با فیلتر و صفحه‌بندی
  // ===========================================================================
  @Post('filter')
  @Roles('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'CASHIER', 'SALES', 'PURCHASE', 'WAREHOUSE_STAFF', 'VIEWER', 'HR')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'لیست پیام‌های سیستمی با فیلتر و صفحه‌بندی' })
  @ApiResponse({ status: 200, type: [SystemMessageResponseDto] })
  findAll(
    @CurrentCompany() companyId: string,
    @Body() filters: SystemMessageFiltersDto,
  ) {
    return this.service.findAll(companyId, filters);
  }

  // ===========================================================================
  // COUNT — برای badge روی آیکون زنگوله
  // ===========================================================================
  @Get('count')
  @Roles('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'CASHIER', 'SALES', 'PURCHASE', 'WAREHOUSE_STAFF', 'VIEWER', 'HR')
  @ApiOperation({ summary: 'تعداد پیام‌های خوانده‌نشده (badge)' })
  async count(@CurrentCompany() companyId: string) {
    const [unread, bySeverity] = await Promise.all([
      this.service.countActive(companyId),
      this.service.countBySeverity(companyId),
    ]);
    return {
      unread_count: unread,
      by_severity: bySeverity,
    };
  }

  // ===========================================================================
  // DISMISS ALL — خواندن همه
  // (باید قبل از `:id/dismiss` ثبت شود تا route اشتباه نشود)
  // ===========================================================================
  @Post('dismiss-all')
  @Roles('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'CASHIER', 'SALES', 'PURCHASE', 'WAREHOUSE_STAFF', 'VIEWER', 'HR')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'خواندن همه پیام‌های فعال' })
  dismissAll(
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.dismissAll(companyId, userId);
  }

  // ===========================================================================
  // DISMISS ONE — دکمه × در کارت
  // ===========================================================================
  @Post(':id/dismiss')
  @Roles('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'CASHIER', 'SALES', 'PURCHASE', 'WAREHOUSE_STAFF', 'VIEWER', 'HR')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'خوانده شدن یک پیام (بستن کارت)' })
  @ApiParam({ name: 'id' })
  dismiss(
    @CurrentCompany() companyId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.dismiss(companyId, id, userId);
  }

  // ===========================================================================
  // FIND ONE — جزئیات یک پیام
  // ===========================================================================
  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'CASHIER', 'SALES', 'PURCHASE', 'WAREHOUSE_STAFF', 'VIEWER', 'HR')
  @ApiOperation({ summary: 'دریافت یک پیام با شناسه' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 404, description: 'پیام یافت نشد' })
  findOne(
    @CurrentCompany() companyId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.findOne(companyId, id);
  }
}