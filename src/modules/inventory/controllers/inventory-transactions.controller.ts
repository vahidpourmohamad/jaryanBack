import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { InventoryService } from '../services/inventory-transactions.service';
import { WarehouseReceiptDto } from '../dto/inventoryAction/warehouse-receipt.dto';
import { WarehouseDispatchDto } from '../dto/inventoryAction/warehouse-dispatch.dto';
import { InventoryFilterDto } from '../dto/inventoryAction/inventory-filter.dto';
import { StocktakeDto } from '../dto/stockTake/stocktake.dto';
import { StocktakeItemsQueryDto } from '../dto/stockTake/stocktake-items-query.dto';
import { StockInventoryFilterDto } from '../dto/inventoryAction/inventory-stock-filter.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Inventory')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryTransactionsService: InventoryService) {}

  /**
   * ثبت رسید انبار (خرید/برگشت فروش)
   * نیاز به مجوز: inventory:adjust
   */
  @Post('receipt')
  @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
  @RequirePermissions('inventory:adjust')
  @ApiOperation({ summary: 'ثبت رسید انبار (خرید/برگشت فروش)' })
  @ApiResponse({ status: 201, description: 'رسید انبار ثبت شد' })
  async receiveToWarehouse(
    @Body() dto: WarehouseReceiptDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.inventoryTransactionsService.receiveToWarehouse(
      dto,
      companyId,
      userId,
    );
  }

  /**
   * ثبت حواله انبار (فروش/برگشت خرید)
   * نیاز به مجوز: inventory:adjust
   */
  @Post('dispatch')
  @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
  @RequirePermissions('inventory:adjust')
  @ApiOperation({ summary: 'ثبت حواله انبار (فروش/برگشت خرید)' })
  @ApiResponse({ status: 201, description: 'حواله انبار ثبت شد' })
  async dispatchFromWarehouse(
    @Body() dto: WarehouseDispatchDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.inventoryTransactionsService.dispatchFromWarehouse(
      dto,
      companyId,
      userId,
    );
  }

  /**
   * دریافت موجودی یک کالا در انبار
   * نیاز به مجوز: inventory:view
   */
  @Get('stock/:productId/:warehouseId')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'دریافت موجودی یک کالا در انبار' })
  @ApiResponse({ status: 200, description: 'موجودی کالا' })
  async getStock(
    @Param('productId') productId: string,
    @Param('warehouseId') warehouseId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.inventoryTransactionsService.getStockQuantity(
      productId,
      warehouseId,
      companyId,
    );
  }

  /**
   * بررسی کفایت موجودی قبل از خروج
   * نیاز به مجوز: inventory:view
   */
  @Get('check-stock/:productId/:warehouseId')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'بررسی کفایت موجودی' })
  @ApiResponse({ status: 200, description: 'نتیجه بررسی موجودی' })
  async checkStock(
    @Param('productId') productId: string,
    @Param('warehouseId') warehouseId: string,
    @Query('quantity') quantity: number,
    @CurrentCompany() companyId: string,
  ) {
    return this.inventoryTransactionsService.validateStockAvailability(
      productId,
      warehouseId,
      companyId,
      quantity,
    );
  }

  /**
   * گزارش تراکنش‌های انبار
   * نیاز به مجوز: inventory:view
   */
  @Post('transactions')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'گزارش تراکنش‌های انبار' })
  @ApiResponse({ status: 200, description: 'گزارش تراکنش‌ها' })
  async getTransactions(
    @Body() filters: InventoryFilterDto,
    @CurrentCompany() companyId: string,
  ) {
    return this.inventoryTransactionsService.getTransactions(companyId, filters);
  }

  /**
   * دریافت کاردکس کالا
   * نیاز به مجوز: inventory:view
   */
  @Get('stock-card/:productId/:warehouseId')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'کاردکس کالا' })
  @ApiResponse({ status: 200, description: 'کاردکس کالا' })
  async getStockCard(
    @Param('productId') productId: string,
    @Param('warehouseId') warehouseId: string,
    @Query('fromDate') fromDate: string,
    @Query('toDate') toDate: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.inventoryTransactionsService.getStockCard(
      productId,
      warehouseId,
      companyId,
      fromDate,
      toDate,
    );
  }

  /**
   * دریافت وضعیت انبار یک فاکتور
   * نیاز به مجوز: inventory:view
   */
  @Get('invoice-status/:invoiceId')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'وضعیت انبار فاکتور' })
  @ApiResponse({ status: 200, description: 'وضعیت انبار' })
  async getInvoiceWarehouseStatus(
    @Param('invoiceId') invoiceId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.inventoryTransactionsService.getInvoiceWarehouseStatus(
      invoiceId,
      companyId,
    );
  }

  /**
   * دریافت لیست موجودی انبارها با فیلتر
   * نیاز به مجوز: inventory:view
   */
  @Post('stock-list')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'لیست موجودی انبارها با فیلتر' })
  @ApiResponse({ status: 200, description: 'لیست موجودی' })
  async getStockInventory(
    @CurrentCompany() companyId: string,
    @Body() data: StockInventoryFilterDto,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.inventoryTransactionsService.getStockListWithFilters(
      companyId,
      data,
      page,
      limit,
    );
  }

  /**
   * ثبت انبارگردانی
   * نیاز به مجوز: inventory:adjust
   */
  @Post('stocktake')
  @Roles('ADMIN', 'WAREHOUSE_KEEPER')
  @RequirePermissions('inventory:adjust')
  @ApiOperation({ summary: 'ثبت انبارگردانی' })
  @ApiResponse({ status: 201, description: 'انبارگردانی ثبت شد' })
  async submitStocktake(
    @Body() dto: StocktakeDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.inventoryTransactionsService.processStocktake(
      companyId,
      userId,
      dto,
    );
  }

  /**
   * دریافت اقلام برای انبارگردانی
   * نیاز به مجوز: inventory:view
   */
  @Get('stocktake-items')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'دریافت اقلام برای انبارگردانی' })
  @ApiResponse({ status: 200, description: 'لیست اقلام' })
  async getStocktakeItems(
    @Query() query: StocktakeItemsQueryDto,
    @CurrentCompany() companyId: string,
  ) {
    return this.inventoryTransactionsService.getStocktakeItems(companyId, query);
  }
}