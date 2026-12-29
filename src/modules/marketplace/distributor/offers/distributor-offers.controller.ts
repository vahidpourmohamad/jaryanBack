import { Controller, Get, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { DistributorOffersService } from './distributor-offers.service';
import { UpsertOfferDto } from './dto/upsert-offer.dto';
import { CurrentDistributor } from '../../../../common/decorators/distributor.decorator';
import { Roles } from '../../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../../common/decorators/permissions.decorator';

@ApiTags('Marketplace / Distributor Offers')
@ApiBearerAuth()
@Controller('marketplace/distributor/offers')
export class DistributorOffersController {
  constructor(private readonly service: DistributorOffersService) {}

  @Get()
  @Roles('DISTRIBUTOR_ADMIN', 'DISTRIBUTOR_VIEWER')
  // @RequirePermissions('distributor_offer:view')
  @ApiOperation({ summary: 'لیست قیمت‌های روزانه توزیع‌کننده' })
  @ApiQuery({ name: 'page',   required: false })
  @ApiQuery({ name: 'limit',  required: false })
  @ApiQuery({ name: 'search', required: false })
  list(
    @CurrentDistributor('id') distributorId: string,
    @Query('page')   page?: string,
    @Query('limit')  limit?: string,
    @Query('search') search?: string,
  ) {
    return this.service.list(
      distributorId,
      page  ? parseInt(page, 10)  : 1,
      limit ? parseInt(limit, 10) : 20,
      search,
    );
  }

 @Get(':offerId')
  @Roles('DISTRIBUTOR_ADMIN', 'DISTRIBUTOR_VIEWER')
  // @RequirePermissions('distributor_offer:view')
  @ApiOperation({ summary: 'دریافت اطلاعات یک پیشنهاد' })
  @ApiResponse({ status: 200, description: 'اطلاعات پیشنهاد دریافت شد' })
  @ApiQuery({ name: 'offerId', required: true })
  getOneOffer(
    @Param('offerId') offerId: string,
  ) {
    return this.service.getOneOffer(offerId);
  }



  @Put(':globalProductId')
  @Roles('DISTRIBUTOR_ADMIN')
  // @RequirePermissions('distributor_offer:update')
  @ApiOperation({ summary: 'ایجاد یا ویرایش قیمت/شرایط برای یک محصول' })
  @ApiResponse({ status: 200, description: 'قیمت ذخیره شد' })
  upsert(
    @CurrentDistributor('id') distributorId: string,
    @CurrentDistributor('user_id') userId: string,
    @Param('globalProductId') globalProductId: string,
    @Body() dto: UpsertOfferDto,
  ) {
    return this.service.upsert(distributorId, globalProductId, dto, userId);
  }

  @Delete(':offerId')
  @Roles('DISTRIBUTOR_ADMIN')
  // @RequirePermissions('distributor_offer:update')
  @ApiOperation({ summary: 'غیرفعال‌سازی یک پیشنهاد' })
  remove(
    @CurrentDistributor('id') distributorId: string,
    @Param('offerId') offerId: string,
  ) {
    return this.service.remove(distributorId, offerId);
  }
}