// src/modules/inventory-layers/controllers/inventory-layers.controller.ts

import {
  Controller, Get, Param, Query, ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiHeader, ApiOperation, ApiParam,
} from '@nestjs/swagger';

import { InventoryLayersService } from '../services/inventory-layers.service';
import { ProductLayersQueryDto } from '../dto/product-layers-query.dto';
import { ExpiringQueryDto } from '../dto/expiring-query.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Inventory Layers')
@ApiBearerAuth()
@ApiHeader({ name: 'X-Company-ID', required: true })
@Controller('inventory-layers')
export class InventoryLayersController {
  constructor(private readonly service: InventoryLayersService) {}

  @Get('by-product/:productId')
  @Roles('ADMIN', 'ACCOUNTANT', 'STORE_KEEPER')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'لایه‌های یک محصول در انبار (FEFO)' })
  @ApiParam({ name: 'productId' })
  getProductLayers(
    @CurrentCompany() companyId: string,
    @Param('productId', new ParseUUIDPipe()) productId: string,
    @Query() query: ProductLayersQueryDto,
  ) {
    return this.service.getProductLayers(companyId, productId, query);
  }

  @Get('expiring')
  @Roles('ADMIN', 'ACCOUNTANT', 'STORE_KEEPER')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'اقلام منقضی یا نزدیک انقضا' })
  getExpiring(
    @CurrentCompany() companyId: string,
    @Query() query: ExpiringQueryDto,
  ) {
    return this.service.getExpiring(companyId, query);
  }
}