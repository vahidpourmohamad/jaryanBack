import {
  Controller, Post, Get, Patch, Body, Param, Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderFiltersDto } from './dto/order-filters.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Marketplace / Buyer Orders')
@ApiBearerAuth()
@Controller('marketplace/orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  @Post()
  @Roles('ADMIN', 'ACCOUNTANT', 'PURCHASER')
  // @RequirePermissions('marketplace_order:create')
  @ApiOperation({ summary: 'ایجاد پیش‌نویس سفارش' })
  create(
    @Body() dto: CreateOrderDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.create(dto, companyId, userId);
  }

  @Get()
  @Roles('ADMIN', 'ACCOUNTANT', 'PURCHASER', 'USER')
  // @RequirePermissions('marketplace_order:view')
  @ApiOperation({ summary: 'لیست سفارش‌های سوپرمارکت' })
  list(
    @CurrentCompany() companyId: string,
    @Query() filters: OrderFiltersDto,
  ) {
    return this.service.list(companyId, filters);
  }

  @Get(':id')
  @Roles('ADMIN', 'ACCOUNTANT', 'PURCHASER', 'USER')
  // @RequirePermissions('marketplace_order:view')
  @ApiOperation({ summary: 'جزئیات سفارش' })
  findOne(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.service.findOne(id, companyId);
  }

  @Patch(':id/submit')
  @Roles('ADMIN', 'ACCOUNTANT', 'PURCHASER')
  // @RequirePermissions('marketplace_order:update')
  @ApiOperation({ summary: 'ارسال سفارش به توزیع‌کننده' })
  submit(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.submit(id, companyId, userId);
  }

  @Patch(':id/cancel')
  @Roles('ADMIN', 'ACCOUNTANT', 'PURCHASER')
  // @RequirePermissions('marketplace_order:update')
  @ApiOperation({ summary: 'لغو سفارش' })
  cancel(
    @Param('id') id: string,
    @Body() body: { reason?: string },
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.cancel(id, companyId, userId, body?.reason);
  }

  @Patch(':id/delivered')
  @Roles('ADMIN', 'ACCOUNTANT', 'PURCHASER')
  // @RequirePermissions('marketplace_order:update')
  @ApiOperation({ summary: 'علامت‌گذاری تحویل‌شده (اطلاعاتی)' })
  markDelivered(
    @Param('id') id: string,
    @Body() body: { items: Array<{ item_id: string; received_qty: number }> },
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.markDelivered(id, companyId, userId, body?.items || []);
  }
}