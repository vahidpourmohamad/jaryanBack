import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';
import { CatalogFiltersDto } from './dto/catalog-filters.dto';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Marketplace / Catalog')
@ApiBearerAuth()
@Controller('marketplace/catalog')
export class CatalogController {
  constructor(private readonly service: CatalogService) {}

  @Post('search')
  @Roles('ADMIN', 'ACCOUNTANT', 'PURCHASER', 'USER')
  // @RequirePermissions('marketplace_catalog:view')
  @ApiOperation({ summary: 'جستجو در کاتالوگ تجمیعی توزیع‌کنندگان' })
  @ApiResponse({ status: 200, description: 'لیست پیشنهادها' })
  search(@Body() filters: CatalogFiltersDto) {
    return this.service.search(filters);
  }

  @Get('products/:globalProductId/offers')
  @Roles('ADMIN', 'ACCOUNTANT', 'PURCHASER', 'USER')
  // @RequirePermissions('marketplace_catalog:view')
  @ApiOperation({ summary: 'همه توزیع‌کننده‌های یک کالای گلوبال' })
  productOffers(@Param('globalProductId') globalProductId: string) {
    return this.service.productOffers(globalProductId);
  }
}