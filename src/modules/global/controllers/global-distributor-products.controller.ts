// src/modules/global-catalog/controllers/global-distributor-products.controller.ts

import {
  Controller, Get, Post, Body, Param, Delete, Query,
  ParseUUIDPipe, HttpCode, HttpStatus, BadRequestException,
} from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiResponse,
} from '@nestjs/swagger';

import { GlobalDistributorProductsService } from '../services/global-distributor-products.service';
import { CreateGlobalDistributorProductDto } from '../dto/create-global-distributor-product.dto';
import { DistributorProductFiltersDto } from '../dto/distributor-product-filters.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

/**
 * کنترلر اتصال توزیع‌کننده ↔ محصول.
 * ساده: فقط connect / disconnect / view.
 */
@ApiTags('Global Catalog — Distributor Products')
@ApiBearerAuth()
@Controller('global-distributor-products')
export class GlobalDistributorProductsController {
  constructor(private readonly service: GlobalDistributorProductsService) {}

  // ===========================================================================
  // CREATE (اتصال یک محصول)
  // ===========================================================================
  @Post()
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor-product:create')
  @ApiOperation({ summary: 'اتصال یک محصول به توزیع‌کننده' })
  @ApiResponse({ status: 201, description: 'اتصال ایجاد شد' })
  @ApiResponse({ status: 409, description: 'اتصال فعال قبلی وجود دارد' })
  create(
    @Body() dto: CreateGlobalDistributorProductDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.create(dto, userId);
  }

  // ===========================================================================
  // BULK LINK (اتصال دسته‌ای)
  // ===========================================================================
  @Post('bulk-link')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor-product:create')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'اتصال دسته‌ای محصولات به یک توزیع‌کننده (حداکثر ۵۰۰)' })
  bulkLink(
    @Body()
    body: {
      distributor_id: string;
      product_ids: string[];
      notes?: string;
    },
    @CurrentUser('id') userId: string,
  ) {
    if (!Array.isArray(body?.product_ids)) {
      throw new BadRequestException('product_ids باید آرایه باشد');
    }
    return this.service.bulkLink(
      body.distributor_id,
      body.product_ids,
      userId,
      body.notes,
    );
  }

  // ===========================================================================
  // FIND ALL (با فیلتر)
  // ===========================================================================
  @Post('filter')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'PURCHASER', 'CASHIER')
  // @RequirePermissions('global-distributor-product:view')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'لیست اتصال‌ها با فیلتر' })
  findAll(@Body() filters: DistributorProductFiltersDto) {
    return this.service.findAll(filters);
  }

  // ===========================================================================
  // BY DISTRIBUTOR
  // ===========================================================================
  @Get('by-distributor/:distributorId')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'PURCHASER', 'CASHIER')
  // @RequirePermissions('global-distributor-product:view')
  @ApiOperation({ summary: 'همه محصولات یک توزیع‌کننده' })
  @ApiParam({ name: 'distributorId' })
  findByDistributor(
    @Param('distributorId', new ParseUUIDPipe()) distributorId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('search') search?: string,
  ) {
    return this.service.findByDistributor(distributorId, {
      page: Math.max(1, Number(page) || 1),
      limit: Math.max(1, Math.min(200, Number(limit) || 20)),
      search,
    });
  }

  // ===========================================================================
  // BY PRODUCT
  // ===========================================================================
  @Get('by-product/:productId')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'PURCHASER', 'CASHIER')
  // @RequirePermissions('global-distributor-product:view')
  @ApiOperation({ summary: 'همه توزیع‌کنندگان یک محصول' })
  @ApiParam({ name: 'productId' })
  findByProduct(
    @Param('productId', new ParseUUIDPipe()) productId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.service.findByProduct(productId, {
      page: Math.max(1, Number(page) || 1),
      limit: Math.max(1, Math.min(200, Number(limit) || 20)),
    });
  }

  // ===========================================================================
  // FIND ONE
  // ===========================================================================
  @Get(':id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'PURCHASER', 'CASHIER')
  // @RequirePermissions('global-distributor-product:view')
  @ApiOperation({ summary: 'دریافت یک اتصال' })
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.findOne(id);
  }

  // ===========================================================================
  // SOFT DELETE (قطع اتصال)
  // ===========================================================================
  @Delete(':id')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor-product:delete')
  @ApiOperation({ summary: 'قطع اتصال (soft delete)' })
  remove(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.remove(id, userId);
  }

  // ===========================================================================
  // RESTORE
  // ===========================================================================
  @Post(':id/restore')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor-product:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'بازیابی اتصال قطع‌شده' })
  restore(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.restore(id, userId);
  }

  // ===========================================================================
  // HARD DELETE
  // ===========================================================================
  @Delete(':id/hard')
  @Roles('SUPER_ADMIN')
  // @RequirePermissions('global-distributor-product:hard-delete')
  @ApiOperation({ summary: 'حذف فیزیکی (فقط برای اتصال غیرفعال)' })
  hardDelete(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.hardDelete(id);
  }
}