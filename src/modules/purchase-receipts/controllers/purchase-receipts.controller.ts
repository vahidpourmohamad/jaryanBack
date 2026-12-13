// src/modules/purchase-receipts/controllers/purchase-receipts.controller.ts

import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { PurchaseReceiptsService } from '../services/purchase-receipts.service';
import { CreatePurchaseReceiptDto } from '../dto/create-purchase-receipt.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Purchase Receipts')
@ApiBearerAuth()
@ApiHeader({ name: 'X-Company-ID', required: true })
@Controller('purchase-receipts')
export class PurchaseReceiptsController {
  constructor(private readonly service: PurchaseReceiptsService) {}

  @Post()
  @Roles('ADMIN', 'ACCOUNTANT', 'STORE_KEEPER')
  @RequirePermissions('purchase-receipt:create')
  @HttpCode(201)
  @ApiOperation({ summary: 'ثبت دریافت کالا (فاکتور خرید + رسید انبار — اتمیک)' })
  create(
    @Body() dto: CreatePurchaseReceiptDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.create(dto, companyId, userId);
  }
}