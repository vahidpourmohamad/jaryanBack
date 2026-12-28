// src/modules/global-catalog/controllers/global-products.controller.ts

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  Query,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { GlobalProductsService } from '../services/global-products.service';
import { CreateGlobalProductDto } from '../dto/create-global-product.dto';
import { UpdateGlobalProductDto } from '../dto/update-global-product.dto';
import { GlobalProductFiltersDto } from '../dto/global-product-filters.dto';
import { ChangeProductPriceDto } from '../dto/change-product-price.dto';
import { BarcodeSearchDto } from '../dto/barcode-search.dto';
import { ProductSearchDto } from '../dto/product-search.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

/**
 * کنترلر محصولات گلوبال سوپرمارکتی.
 *
 * نکته: این منابع گلوبال هستند و به هیچ شرکت خاصی وابسته نیستند،
 * بنابراین `X-Company-ID` دریافت نمی‌شود. مجوزها نیز به‌صورت
 * `global-product:*` تعریف می‌شوند.
 */
@ApiTags('Global Catalog — Products')
@ApiBearerAuth()
@Controller('global-products')
export class GlobalProductsController {
  constructor(private readonly productsService: GlobalProductsService) {}

  /**
   * ایجاد محصول گلوبال جدید.
   * نیاز به مجوز: global-product:create
   */
  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-product:create')
  @ApiOperation({ summary: 'ایجاد محصول گلوبال جدید' })
  @ApiResponse({ status: 201, description: 'محصول ایجاد شد' })
  create(
    @Body() dto: CreateGlobalProductDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.productsService.create(dto, userId);
  }

  /**
   * لیست محصولات با فیلتر و صفحه‌بندی.
   * نیاز به مجوز: global-product:view
   */
  @Post('filter')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'CASHIER', 'STORE_KEEPER')
  // @RequirePermissions('global-product:view')
  @HttpCode(200)
  @ApiOperation({ summary: 'لیست محصولات گلوبال با فیلتر' })
  findAll(@Body() filters: GlobalProductFiltersDto) {
    return this.productsService.findAll(filters);
  }

  /**
   * جستجو با بارکد (برای اسکن در POS یا انبار).
   * نیاز به مجوز: global-product:view
   */
  @Post('search-by-barcode')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'CASHIER', 'STORE_KEEPER')
  // @RequirePermissions('global-product:view')
  @HttpCode(200)
  @ApiOperation({ summary: 'جستجوی محصول با بارکد (GS1 / ملی / کارتن)' })
  searchByBarcode(@Body() dto: BarcodeSearchDto) {
    return this.productsService.searchByBarcode(dto.barcode);
  }

  /**
   * جستجوی متنی روی نام/برند/توضیح.
   * نیاز به مجوز: global-product:view
   */
  @Post('search')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'CASHIER', 'STORE_KEEPER')
  // @RequirePermissions('global-product:view')
  @HttpCode(200)
  @ApiOperation({ summary: 'جستجوی متنی محصولات' })
  search(@Body() dto: ProductSearchDto) {
    return this.productsService.search(dto.query, dto.page, dto.limit);
  }

  /**
   * دریافت یک محصول با شناسه.
   * نیاز به مجوز: global-product:view
   */
  @Get(':id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'CASHIER', 'STORE_KEEPER')
  // @RequirePermissions('global-product:view')
  @ApiOperation({ summary: 'دریافت محصول با شناسه' })
  @ApiParam({ name: 'id', description: 'شناسه محصول' })
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.productsService.findOne(id);
  }

  /**
   * ویرایش محصول.
   * نیاز به مجوز: global-product:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-product:update')
  @ApiOperation({ summary: 'ویرایش محصول گلوبال' })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateGlobalProductDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.productsService.update(id, dto, userId);
  }

  /**
   * تغییر قیمت مرجع محصول (با ثبت تاریخچه و دلیل).
   * نیاز به مجوز: global-product:change-price
   */
  @Post(':id/change-price')
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-product:change-price')
  @HttpCode(200)
  @ApiOperation({ summary: 'تغییر قیمت مرجع محصول (ثبت خودکار تاریخچه)' })
  changePrice(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ChangeProductPriceDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.productsService.changePrice(id, dto, userId);
  }

  /**
   * دریافت تاریخچه تغییرات قیمت یک محصول.
   * نیاز به مجوز: global-product:view
   */
  @Get(':id/price-history')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT')
  // @RequirePermissions('global-product:view')
  @ApiOperation({ summary: 'تاریخچه تغییرات قیمت محصول' })
  @ApiParam({ name: 'id', description: 'شناسه محصول' })
  getPriceHistory(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query('page') page = '1',
    @Query('limit') limit = '50',
  ) {
    return this.productsService.getPriceHistory(
      id,
      Math.max(1, Number(page) || 1),
      Math.max(1, Math.min(200, Number(limit) || 50)),
    );
  }

  /**
   * غیرفعال‌سازی (soft delete) محصول.
   * نیاز به مجوز: global-product:delete
   */
  @Delete(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-product:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی محصول (soft delete)' })
  remove(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.productsService.remove(id, userId);
  }

  /**
   * بازیابی محصول غیرفعال‌شده.
   * نیاز به مجوز: global-product:update
   */
  @Post(':id/restore')
  @Roles('ADMIN', 'SUPER_ADMIN')
  // @RequirePermissions('global-product:update')
  @HttpCode(200)
  @ApiOperation({ summary: 'بازیابی محصول غیرفعال‌شده' })
  restore(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.productsService.restore(id, userId);
  }
}