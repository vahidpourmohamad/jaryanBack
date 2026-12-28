// src/modules/global-catalog/controllers/global-distributors.controller.ts

import {
  Controller, Get, Post, Body, Patch, Param, Delete, Query,
  ParseUUIDPipe, HttpCode, HttpStatus, BadRequestException,
} from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiOperation, ApiParam,
  ApiResponse, ApiQuery,
} from '@nestjs/swagger';

import { GlobalDistributorsService } from '../services/global-distributors.service';
import { CreateGlobalDistributorDto } from '../dto/create-global-distributor.dto';
import { UpdateGlobalDistributorDto } from '../dto/update-global-distributor.dto';
import { GlobalDistributorFiltersDto } from '../dto/global-distributor-filters.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

/**
 * کنترلر توزیع‌کنندگان گلوبال.
 *
 * نکته: منبع گلوبال است و به هیچ شرکت خاصی وابسته نیست،
 * پس هدر `X-Company-ID` دریافت نمی‌شود.
 */
@ApiTags('Global Catalog — Distributors')
@ApiBearerAuth()
@Controller('global-distributors')
export class GlobalDistributorsController {
  constructor(private readonly service: GlobalDistributorsService) {}

  // ===========================================================================
  // CREATE
  // ===========================================================================
  @Post()
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor:create')
  @ApiOperation({ summary: 'ایجاد توزیع‌کننده جدید' })
  @ApiResponse({ status: 201, description: 'توزیع‌کننده ایجاد شد' })
  @ApiResponse({ status: 409, description: 'کد یا شناسه ملی تکراری' })
  create(
    @Body() dto: CreateGlobalDistributorDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.create(dto, userId);
  }

  // ===========================================================================
  // FIND ALL (با فیلتر)
  // ===========================================================================
  @Post('filter')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'PURCHASER', 'CASHIER')
  // @RequirePermissions('global-distributor:view')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'لیست توزیع‌کنندگان با فیلتر و صفحه‌بندی' })
  findAll(@Body() filters: GlobalDistributorFiltersDto) {
    return this.service.findAll(filters);
  }

  // ===========================================================================
  // SEARCH (سبک)
  // ===========================================================================
  @Get('search')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'PURCHASER', 'CASHIER')
  // @RequirePermissions('global-distributor:view')
  @ApiOperation({ summary: 'جستجوی سبک توزیع‌کنندگان (autocomplete)' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'limit', required: false, description: 'حداکثر ۱۰۰' })
  search(@Query('q') q?: string, @Query('limit') limit = '20') {
    const capLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    return this.service.search(q, capLimit);
  }

  // ===========================================================================
  // BY CODE
  // ===========================================================================
  @Get('by-code/:code')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'PURCHASER', 'CASHIER')
  // @RequirePermissions('global-distributor:view')
  @ApiOperation({ summary: 'یافتن توزیع‌کننده با کد' })
  @ApiParam({ name: 'code' })
  async findByCode(@Param('code') code: string) {
    const d = await this.service.findByCode(code);
    return { found: !!d, item: d };
  }

  // ===========================================================================
  // STATS
  // ===========================================================================
  @Get(':id/stats')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'PURCHASER')
  // @RequirePermissions('global-distributor:view')
  @ApiOperation({ summary: 'آمار تعداد محصولات توزیع‌کننده' })
  @ApiParam({ name: 'id' })
  getStats(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.getStats(id);
  }

  // ===========================================================================
  // FIND ONE
  // ===========================================================================
  @Get(':id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'PURCHASER', 'CASHIER')
  // @RequirePermissions('global-distributor:view')
  @ApiOperation({ summary: 'دریافت توزیع‌کننده با شناسه' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 404, description: 'توزیع‌کننده یافت نشد' })
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.findOne(id);
  }

  // ===========================================================================
  // UPDATE
  // ===========================================================================
  @Patch(':id')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor:update')
  @ApiOperation({ summary: 'ویرایش توزیع‌کننده' })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateGlobalDistributorDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.update(id, dto, userId);
  }

  // ===========================================================================
  // VERIFY
  // ===========================================================================
  @Post(':id/verify')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor:verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'تأیید توزیع‌کننده (نمایش عمومی در سوپرمارکت‌ها)' })
  verify(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.verify(id, userId);
  }

  // ===========================================================================
  // SOFT DELETE
  // ===========================================================================
  @Delete(':id')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی توزیع‌کننده (soft delete)' })
  @ApiQuery({ name: 'force', required: false, type: Boolean })
  remove(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
    @Query('force') force?: string,
  ) {
    const isForce = force === 'true' || force === '1';
    return this.service.remove(id, userId, isForce);
  }

  // ===========================================================================
  // RESTORE
  // ===========================================================================
  @Post(':id/restore')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'بازیابی توزیع‌کننده غیرفعال‌شده' })
  restore(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.restore(id, userId);
  }

  // ===========================================================================
  // BULK OPERATIONS
  // ===========================================================================
  @Post('bulk-delete')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor:delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'غیرفعال‌سازی دسته‌ای (حداکثر ۵۰۰)' })
  bulkRemove(
    @Body() body: { ids: string[] },
    @CurrentUser('id') userId: string,
  ) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('فیلد ids باید آرایه باشد');
    }
    return this.service.bulkRemove(body.ids, userId);
  }

  @Post('bulk-restore')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'بازیابی دسته‌ای (حداکثر ۵۰۰)' })
  bulkRestore(
    @Body() body: { ids: string[] },
    @CurrentUser('id') userId: string,
  ) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('فیلد ids باید آرایه باشد');
    }
    return this.service.bulkRestore(body.ids, userId);
  }

  // ===========================================================================
  // HARD DELETE
  // ===========================================================================
  @Delete(':id/hard')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor:hard-delete')
  @ApiOperation({ summary: 'حذف فیزیکی (بدون وابستگی محصول)' })
  hardDelete(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.hardDelete(id);
  }
}