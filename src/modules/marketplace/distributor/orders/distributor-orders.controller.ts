import {
  Controller, Get, Post, Patch, Body, Param, Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { DistributorOrdersService } from './distributor-orders.service';
import { ConfirmOrderDto, ShipOrderDto } from './dto/confirm-order.dto';
import { CurrentDistributor } from '../../../../common/decorators/distributor.decorator';
import { Roles } from '../../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../../common/decorators/permissions.decorator';

@ApiTags('Marketplace / Distributor Orders')
@ApiBearerAuth()
@Controller('marketplace/distributor/orders')
export class DistributorOrdersController {
  constructor(private readonly service: DistributorOrdersService) {}

  @Get()
  @Roles('DISTRIBUTOR_ADMIN', 'DISTRIBUTOR_VIEWER')
  // @RequirePermissions('distributor_order:view')
  @ApiOperation({ summary: 'لیست سفارش‌های ارسالی به این توزیع‌کننده' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'page',   required: false })
  @ApiQuery({ name: 'limit',  required: false })
  list(
    @CurrentDistributor('id') distributorId: string,
    @Query('status') status?: string,
    @Query('page')   page?: string,
    @Query('limit')  limit?: string,
  ) {
    return this.service.list(
      distributorId,
      status,
      page  ? parseInt(page, 10)  : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get(':id')
  @Roles('DISTRIBUTOR_ADMIN', 'DISTRIBUTOR_VIEWER')
  // @RequirePermissions('distributor_order:view')
  findOne(
    @CurrentDistributor('id') distributorId: string,
    @Param('id') id: string,
  ) {
    return this.service.findOne(id, distributorId);
  }

  @Post(':id/confirm')
  @Roles('DISTRIBUTOR_ADMIN')
  // @RequirePermissions('distributor_order:confirm')
  @ApiOperation({
    summary: 'تأیید سفارش + ویرایش قیمت‌ها و شرایط',
    description:
      'قیمت‌های تأییدشده تعهدآور نیستند — فاکتور خرید نهایی هنگام تحویل توسط سوپرمارکت صادر می‌شود.',
  })
  @ApiResponse({ status: 200, description: 'سفارش تأیید شد' })
  confirm(
    @CurrentDistributor('id') distributorId: string,
    @Param('id') id: string,
    @Body() dto: ConfirmOrderDto,
  ) {
    return this.service.confirm(id, distributorId, dto);
  }

  @Post(':id/reject')
  @Roles('DISTRIBUTOR_ADMIN')
  // @RequirePermissions('distributor_order:reject')
  @ApiOperation({ summary: 'رد سفارش' })
  reject(
    @CurrentDistributor('id') distributorId: string,
    @Param('id') id: string,
    @Body() body: { reason: string },
  ) {
    return this.service.reject(id, distributorId, body?.reason);
  }

  @Patch(':id/ship')
  @Roles('DISTRIBUTOR_ADMIN')
  // @RequirePermissions('distributor_order:ship')
  @ApiOperation({ summary: 'علامت‌گذاری به‌عنوان ارسال‌شده' })
  ship(
    @CurrentDistributor('id') distributorId: string,
    @Param('id') id: string,
    @Body() dto: ShipOrderDto,
  ) {
    return this.service.ship(id, distributorId, dto);
  }
}