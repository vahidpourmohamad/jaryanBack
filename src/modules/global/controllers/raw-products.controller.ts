// src/modules/global-catalog/controllers/raw-products.controller.ts

import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { RawProductsService } from '../services/raw-products.service';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

/**
 * کنترلر lookup محصولات خام.
 * فقط-خواندنی است و برای پر کردن فرم محصول گلوبال استفاده می‌شود.
 */
@ApiTags('Global Catalog — Raw Products Lookup')
@ApiBearerAuth()
@Controller('raw-products')
export class RawProductsController {
  constructor(private readonly service: RawProductsService) {}

  /**
   * یافتن محصول خام با بارکد.
   * اگر پیدا نشد → { found: false, item: null }.
   */
  @Get('by-barcode/:barcode')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'STORE_KEEPER')
  @RequirePermissions('global-product:view')
  @ApiOperation({ summary: 'جستجوی محصول خام با بارکد' })
  async findByBarcode(@Param('barcode') barcode: string) {
    const item = await this.service.findByBarcode(barcode);
    return { found: !!item, item };
  }

  /**
   * جستجوی متنی در محصولات خام (نام/برند/بارکد).
   */
  @Get('search')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'STORE_KEEPER')
  @RequirePermissions('global-product:view')
  @ApiOperation({ summary: 'جستجوی متنی در محصولات خام' })
  @ApiQuery({ name: 'q', required: true })
  @ApiQuery({ name: 'limit', required: false })
  async search(
    @Query('q') q?: string,
    @Query('limit') limit = '20',
  ) {
    const cappedLimit = Math.min(50, Math.max(1, Number(limit) || 20));
    return this.service.searchByName(q ?? '', cappedLimit);
  }
}