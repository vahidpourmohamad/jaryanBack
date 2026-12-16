import {
  Controller, Get, Post, Body, Param, Query, ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiOperation, ApiHeader, ApiQuery, ApiParam,
} from '@nestjs/swagger';
import { PosDiscountsService } from '../services/pos-discounts.service';
import { ApplyDiscountDto } from '../dto/apply-discount.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('POS — Discounts')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('pos/discounts')
export class PosDiscountsController {
  constructor(private readonly posDiscountsService: PosDiscountsService) {}

  @Get('banners')
  @Roles('ADMIN', 'MANAGER', 'CASHIER')
  @RequirePermissions('pos:discount:view')
  @ApiOperation({ summary: 'بنرهای تخفیف برای نمایش در صفحه اصلی POS' })
  banners(@CurrentCompany() companyId: string) {
    return this.posDiscountsService.getBanners(companyId);
  }

  @Get('effective/:productId')
  @Roles('ADMIN', 'MANAGER', 'CASHIER')
  @RequirePermissions('pos:discount:view')
  @ApiOperation({ summary: 'تخفیف مؤثر روی یک کالا (برای نمایش در سبد)' })
  @ApiParam({ name: 'productId' })
  @ApiQuery({ name: 'date', required: false, example: '2025-12-16' })
  effective(
    @Param('productId', new ParseUUIDPipe()) productId: string,
    @CurrentCompany() companyId: string,
    @Query('date') date?: string,
  ) {
    return this.posDiscountsService.getEffective(companyId, productId, date);
  }

  @Post('apply')
  @Roles('ADMIN', 'MANAGER', 'CASHIER')
  @RequirePermissions('pos:discount:apply')
  @ApiOperation({
    summary: 'اعمال تخفیف برنده روی یک ردیف فاکتور (idempotent با invoice_item_id)',
  })
  apply(
    @Body() dto: ApplyDiscountDto,
    @CurrentCompany() companyId: string,
  ) {
    return this.posDiscountsService.apply(companyId, dto);
  }

  @Post('cancel-invoice/:invoiceId')
  @Roles('ADMIN', 'MANAGER', 'CASHIER')
  @RequirePermissions('pos:discount:apply')
  @ApiOperation({ summary: 'لغو همه تخفیف‌های یک فاکتور (هنگام cancel فاکتور)' })
  cancelInvoice(
    @Param('invoiceId', new ParseUUIDPipe()) invoiceId: string,
  ) {
    return this.posDiscountsService.cancelForInvoice(invoiceId);
  }

  @Post('cancel-item/:invoiceItemId')
  @Roles('ADMIN', 'MANAGER', 'CASHIER')
  @RequirePermissions('pos:discount:apply')
  @ApiOperation({ summary: 'لغو تخفیف یک ردیف (هنگام مرجوعی قلم)' })
  cancelItem(
    @Param('invoiceItemId', new ParseUUIDPipe()) invoiceItemId: string,
  ) {
    return this.posDiscountsService.cancelForItem(invoiceItemId);
  }
}