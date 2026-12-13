// src/modules/inventory-write-offs/controllers/inventory-write-offs.controller.ts

import {
  Controller, Get, Post, Body, Query, HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader, ApiQuery } from '@nestjs/swagger';
import { InventoryWriteOffsService } from '../services/inventory-write-offs.service';
import { LossDto } from '../dto/loss.dto';
import { ToTempDto } from '../dto/to-temp.dto';
import { DisposeDto } from '../dto/dispose.dto';
import { ReturnDto } from '../dto/return.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Inventory Write-offs')
@ApiBearerAuth()
@ApiHeader({ name: 'X-Company-ID', required: true })
@Controller('inventory-write-offs')
export class InventoryWriteOffsController {
  constructor(private readonly service: InventoryWriteOffsService) {}

  @Post('loss')
  @Roles('ADMIN', 'STORE_KEEPER')
  @RequirePermissions('inventory-writeoff:create')
  @HttpCode(201)
  @ApiOperation({ summary: 'ثبت کسری/مفقود' })
  loss(@Body() dto: LossDto, @CurrentCompany() c: string, @CurrentUser('id') u: string) {
    return this.service.loss(dto, c, u);
  }

  @Post('to-temp')
  @Roles('ADMIN', 'STORE_KEEPER')
  @RequirePermissions('inventory-writeoff:create')
  @HttpCode(201)
  @ApiOperation({ summary: 'ارسال به انبار موقت' })
  toTemp(@Body() dto: ToTempDto, @CurrentCompany() c: string, @CurrentUser('id') u: string) {
    return this.service.toTemp(dto, c, u);
  }

  @Post('dispose')
  @Roles('ADMIN', 'STORE_KEEPER')
  @RequirePermissions('inventory-writeoff:create')
  @HttpCode(201)
  @ApiOperation({ summary: 'دور ریز از انبار موقت' })
  dispose(@Body() dto: DisposeDto, @CurrentCompany() c: string, @CurrentUser('id') u: string) {
    return this.service.dispose(dto, c, u);
  }

  @Post('return')
  @Roles('ADMIN', 'STORE_KEEPER')
  @RequirePermissions('inventory-writeoff:create')
  @HttpCode(201)
  @ApiOperation({ summary: 'مرجوع به توزیع‌کننده' })
  return(@Body() dto: ReturnDto, @CurrentCompany() c: string, @CurrentUser('id') u: string) {
    return this.service.returnToDistributor(dto, c, u);
  }

  @Get('notifications')
  @Roles('ADMIN', 'STORE_KEEPER', 'ACCOUNTANT')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'اعلان انبارگردانی (اقلام نزدیک انقضا)' })
  @ApiQuery({ name: 'days_ahead', required: false })
  @ApiQuery({ name: 'warehouse_id', required: false })
  getNotifications(
    @CurrentCompany() c: string,
    @Query('days_ahead') days?: string,
    @Query('warehouse_id') wid?: string,
  ) {
    return this.service.getNotifications(c, Number(days) || 30, wid);
  }
}