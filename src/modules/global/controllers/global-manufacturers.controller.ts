// src/modules/global-catalog/controllers/global-manufacturers.controller.ts

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';

import { GlobalManufacturersService } from '../services/global-manufacturers.service';
import { CreateGlobalManufacturerDto } from '../dto/create-global-manufacturer.dto';
import { UpdateGlobalManufacturerDto } from '../dto/update-global-manufacturer.dto';
import { GlobalManufacturerFiltersDto } from '../dto/global-manufacturer-filters.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

/**
 * کنترلر تولیدکنندگان گلوبال سوپرمارکتی.
 *
 * نکته: این منبع گلوبال است و به هیچ شرکت خاصی وابسته نیست،
 * بنابراین هدر `X-Company-ID` دریافت نمی‌شود.
 */
@ApiTags('Global Catalog — Manufacturers')
@ApiBearerAuth()
@Controller('global-manufacturers')
export class GlobalManufacturersController {
  constructor(
    private readonly manufacturersService: GlobalManufacturersService,
  ) {}

  // ===========================================================================
  // CREATE
  // ===========================================================================
  /**
   * ایجاد تولیدکننده جدید.
   * نیاز به مجوز: global-manufacturer:create
   */
  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-manufacturer:create')
  @ApiOperation({ summary: 'ایجاد تولیدکننده جدید' })
  @ApiResponse({ status: 201, description: 'تولیدکننده ایجاد شد' })
  @ApiResponse({ status: 409, description: 'کد یا شناسه ملی تکراری' })
  create(
    @Body() dto: CreateGlobalManufacturerDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.manufacturersService.create(dto, userId);
  }

  // ===========================================================================
  // FIND ALL (با فیلتر)
  // ===========================================================================
  /**
   * لیست تولیدکنندگان با فیلتر، صفحه‌بندی و مرتب‌سازی.
   * نیاز به مجوز: global-manufacturer:view
   *
   * استفاده از POST به‌جای GET برای سازگاری با فیلترهای پیچیده
   * (مشابه الگوی ExpensesController شما).
   */
  @Post('filter')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'CASHIER', 'STORE_KEEPER')
  // @RequirePermissions('global-manufacturer:view')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'لیست تولیدکنندگان با فیلتر و صفحه‌بندی' })
  @ApiResponse({ status: 200, description: 'لیست صفحه‌بندی‌شده' })
  findAll(@Body() filters: GlobalManufacturerFiltersDto) {
    return this.manufacturersService.findAll(filters);
  }

  // ===========================================================================
  // SEARCH (سبک برای dropdown/autocomplete)
  // ===========================================================================
  /**
   * جستجوی سبک برای autocomplete و dropdown.
   * نیاز به مجوز: global-manufacturer:view
   */
  @Get('search')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'CASHIER', 'STORE_KEEPER')
  // @RequirePermissions('global-manufacturer:view')
  @ApiOperation({ summary: 'جستجوی سبک تولیدکنندگان (برای autocomplete)' })
  @ApiQuery({ name: 'q', required: false, description: 'عبارت جستجو' })
  @ApiQuery({ name: 'limit', required: false, description: 'حداکثر ۱۰۰' })
  search(
    @Query('q') q?: string,
    @Query('limit') limit = '20',
  ) {
    const capLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    return this.manufacturersService.search(q, capLimit);
  }

  // ===========================================================================
  // FIND BY CODE
  // ===========================================================================
  /**
   * دریافت تولیدکننده با کد یکتا.
   * نیاز به مجوز: global-manufacturer:view
   */
  @Get('by-code/:code')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'CASHIER', 'STORE_KEEPER')
  // @RequirePermissions('global-manufacturer:view')
  @ApiOperation({ summary: 'دریافت تولیدکننده با کد' })
  @ApiParam({ name: 'code', description: 'کد یکتای تولیدکننده' })
  async findByCode(@Param('code') code: string) {
    const m = await this.manufacturersService.findByCode(code);
    if (!m) {
      // اگر پیدا نشد، هم‌شکل NotFoundException رفتار می‌کنیم
      return { found: false, item: null };
    }
    return { found: true, item: m };
  }

  // ===========================================================================
  // STATS
  // ===========================================================================
  /**
   * آمار محصولات متصل به تولیدکننده.
   * نیاز به مجوز: global-manufacturer:view
   */
  @Get(':id/stats')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT')
  // @RequirePermissions('global-manufacturer:view')
  @ApiOperation({ summary: 'آمار محصولات تولیدکننده' })
  @ApiParam({ name: 'id', description: 'شناسه تولیدکننده' })
  getStats(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.manufacturersService.getStats(id);
  }

  // ===========================================================================
  // FIND ONE
  // ===========================================================================
  /**
   * دریافت یک تولیدکننده با شناسه.
   * نیاز به مجوز: global-manufacturer:view
   */
  @Get(':id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'CASHIER', 'STORE_KEEPER')
  // @RequirePermissions('global-manufacturer:view')
  @ApiOperation({ summary: 'دریافت تولیدکننده با شناسه' })
  @ApiParam({ name: 'id', description: 'شناسه تولیدکننده' })
  @ApiResponse({ status: 404, description: 'تولیدکننده یافت نشد' })
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.manufacturersService.findOne(id);
  }

  // ===========================================================================
  // UPDATE
  // ===========================================================================
  /**
   * ویرایش تولیدکننده.
   * نیاز به مجوز: global-manufacturer:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-manufacturer:update')
  @ApiOperation({ summary: 'ویرایش تولیدکننده' })
  @ApiParam({ name: 'id', description: 'شناسه تولیدکننده' })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateGlobalManufacturerDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.manufacturersService.update(id, dto, userId);
  }

  // ===========================================================================
  // SOFT DELETE
  // ===========================================================================
  /**
   * غیرفعال‌سازی تولیدکننده (soft delete).
   * نیاز به مجوز: global-manufacturer:delete
   *
   * با `?force=true` می‌توان حتی در صورت وجود محصول فعال غیرفعال کرد.
   */
  @Delete(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-manufacturer:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی تولیدکننده (soft delete)' })
  @ApiParam({ name: 'id', description: 'شناسه تولیدکننده' })
  @ApiQuery({ name: 'force', required: false, type: Boolean })
  remove(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
    @Query('force') force?: string,
  ) {
    const isForce = force === 'true' || force === '1';
    return this.manufacturersService.remove(id, userId, isForce);
  }

  // ===========================================================================
  // RESTORE
  // ===========================================================================
  /**
   * بازیابی تولیدکننده غیرفعال‌شده.
   * نیاز به مجوز: global-manufacturer:update
   */
  @Post(':id/restore')
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-manufacturer:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'بازیابی تولیدکننده' })
  @ApiParam({ name: 'id', description: 'شناسه تولیدکننده' })
  restore(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.manufacturersService.restore(id, userId);
  }

  // ===========================================================================
  // BULK SOFT DELETE
  // ===========================================================================
  /**
   * غیرفعال‌سازی دسته‌ای تولیدکنندگان.
   * نیاز به مجوز: global-manufacturer:delete
   */
  @Post('bulk-delete')
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-manufacturer:delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'غیرفعال‌سازی دسته‌ای (حداکثر ۵۰۰ رکورد)' })
  bulkRemove(
    @Body() body: { ids: string[] },
    @CurrentUser('id') userId: string,
  ) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('فیلد ids باید آرایه باشد');
    }
    return this.manufacturersService.bulkRemove(body.ids, userId);
  }

  // ===========================================================================
  // BULK RESTORE
  // ===========================================================================
  /**
   * بازیابی دسته‌ای تولیدکنندگان.
   * نیاز به مجوز: global-manufacturer:update
   */
  @Post('bulk-restore')
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-manufacturer:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'بازیابی دسته‌ای (حداکثر ۵۰۰ رکورد)' })
  bulkRestore(
    @Body() body: { ids: string[] },
    @CurrentUser('id') userId: string,
  ) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('فیلد ids باید آرایه باشد');
    }
    return this.manufacturersService.bulkRestore(body.ids, userId);
  }

  // ===========================================================================
  // HARD DELETE (SUPER_ADMIN فقط)
  // ===========================================================================
  /**
   * حذف فیزیکی تولیدکننده — فقط برای SUPER_ADMIN.
   * نیاز به مجوز: global-manufacturer:hard-delete
   *
   * فقط زمانی مجاز است که هیچ محصولی به آن متصل نباشد.
   */
  @Delete(':id/hard')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-manufacturer:hard-delete')
  @ApiOperation({ summary: 'حذف فیزیکی (فقط SUPER_ADMIN، بدون وابستگی محصول)' })
  @ApiParam({ name: 'id', description: 'شناسه تولیدکننده' })
  hardDelete(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.manufacturersService.hardDelete(id);
  }
}