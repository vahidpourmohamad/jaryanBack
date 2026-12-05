import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { ProductsService } from '../services/products.service';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductFiltersDto } from '../dto/product-filters.dto';
import { ProductTransactionReportDto } from '../dto/product-transaction-report.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Products')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // ============================================================
  // 1) روت‌های ثابت (Static Routes) — باید اول باشند
  // ============================================================

  /**
   * ایجاد کالای جدید
   * نیاز به مجوز: product:create
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('product:create')
  @ApiOperation({ summary: 'ایجاد کالای جدید' })
  @ApiResponse({ status: 201, description: 'کالا ایجاد شد' })
  create(
    @Body() dto: CreateProductDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @CurrentFisical() fisicalPeriodId: string,
  ) {
    return this.productsService.create(dto, companyId, userId, fisicalPeriodId);
  }

  /**
   * دریافت لیست کالاها با فیلتر
   * نیاز به مجوز: product:view
   */
  @Post('filter')
  @RequirePermissions('product:view')
  @ApiOperation({ summary: 'دریافت کالاها با فیلتر' })
  @ApiResponse({ status: 200, description: 'لیست کالاها' })
  findAll(
    @CurrentCompany() companyId: string,
    @Body() filtersDto: ProductFiltersDto,
  ) {
    return this.productsService.findAll(companyId, filtersDto);
  }

  /**
   * جستجوی پیشرفته در کالاها
   * نیاز به مجوز: product:view
   * ⚠️ مهم: این روت باید قبل از ':id' بیاید
   */
  @Get('search')
  @RequirePermissions('product:view')
  @ApiOperation({
    summary: 'جستجوی پیشرفته در کالاها',
    description: 'جستجو در نام کالا، بارکد و کد کالا',
  })
  @ApiQuery({ name: 'search', required: true, description: 'عبارت جستجو' })
  @ApiResponse({ status: 200, description: 'نتایج جستجو' })
  async searchProducts(
    @CurrentCompany() companyId: string,
    @Query('search') searchTerm: string,
  ) {
    if (!searchTerm) {
      return [];
    }
    return await this.productsService.searchProducts(companyId, searchTerm);
  }

  /**
   * دریافت گزارش تراکنش‌های کالا
   * نیاز به مجوز: report:product_account
   * ⚠️ مهم: این روت باید قبل از ':id' بیاید
   */
  @Get('product-transactions')
  @RequirePermissions('report:product_account')
  @ApiOperation({ summary: 'دریافت گزارش تراکنش‌های کالا' })
  @ApiResponse({ status: 200, description: 'گزارش تراکنش‌ها' })
  getProductTransactions(
    @CurrentCompany() companyId: string,
    @Query() dto: ProductTransactionReportDto,
  ) {
    return this.productsService.getProductTransactionReport(companyId, dto);
  }

  // ============================================================
  // 2) روت‌های پارامتری با مسیرهای خاص‌تر (Specific Param Routes)
  // ============================================================

  /**
   * دریافت کالا از طریق شناسه تفصیل
   * نیاز به مجوز: product:view
   */
  @Get(':id/tafzil')
  @RequirePermissions('product:view')
  @ApiOperation({ summary: 'دریافت کالا از طریق تفصیل' })
  @ApiResponse({ status: 200, description: 'اطلاعات کالا' })
  getOneByTafzilId(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.productsService.getOneByTafzilId(id, companyId);
  }

  /**
   * دریافت جزئیات کالا با اطلاعات دوره مالی
   * نیاز به مجوز: product:view
   */
  @Post(':id/detail')
  @RequirePermissions('product:view')
  @ApiOperation({ summary: 'دریافت جزئیات کالا' })
  @ApiResponse({ status: 200, description: 'جزئیات کالا' })
  getDetail(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.productsService.getDetail(companyId, id, fiscalId);
  }

  /**
   * دریافت فاکتورهای مرتبط با کالا
   * نیاز به مجوز: report:product_account
   */
  @Get(':id/detail/invoices')
  @RequirePermissions('report:product_account')
  @ApiOperation({ summary: 'دریافت فاکتورهای کالا' })
  @ApiResponse({ status: 200, description: 'لیست فاکتورها' })
  getInvoices(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @Query('page') page = 1,
    @Query('page_size') pageSize = 20,
  ) {
    return this.productsService.getInvoices(companyId, id, page, pageSize);
  }

  /**
   * دریافت گردش موجودی کالا
   * نیاز به مجوز: report:product_account
   */
  @Get(':id/detail/transactions')
  @RequirePermissions('report:product_account')
  @ApiOperation({ summary: 'دریافت گردش موجودی کالا' })
  @ApiResponse({ status: 200, description: 'گردش موجودی' })
  getTransactions(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @Query('page') page = 1,
    @Query('page_size') pageSize = 20,
  ) {
    return this.productsService.getInventoryLedger(companyId, id, page, pageSize);
  }

  // ============================================================
  // 3) روت‌های PATCH خاص قبل از PATCH عمومی ':id'
  // ============================================================

  /**
   * به‌روزرسانی قیمت فروش کالا
   * نیاز به مجوز: product:update_pricelist
   */
  @Patch(':id/update-price-sale')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('product:update_pricelist')
  @ApiOperation({ summary: 'به‌روزرسانی قیمت فروش کالا' })
  @ApiResponse({ status: 200, description: 'قیمت به‌روزرسانی شد' })
  updatePrice(
    @Param('id') id: string,
    @Body('price') newPrice: number,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.productsService.updatePrice(
      id,
      companyId,
      userId,
      newPrice,
      'sale',
    );
  }

  // ============================================================
  // 4) روت‌های عمومی ':id' — باید آخر بیایند
  // ============================================================

  /**
   * دریافت کالا با شناسه
   * نیاز به مجوز: product:view
   */
  @Get(':id')
  @RequirePermissions('product:view')
  @ApiOperation({ summary: 'دریافت کالا با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات کالا' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.productsService.findOne(id, companyId);
  }

  /**
   * به‌روزرسانی کالا
   * نیاز به مجوز: product:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('product:update')
  @ApiOperation({ summary: 'به‌روزرسانی کالا' })
  @ApiResponse({ status: 200, description: 'کالا به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @CurrentFisical() fisicalPeriodId: string,
  ) {
    return this.productsService.update(id, dto, companyId, userId, fisicalPeriodId);
  }

  /**
   * غیرفعال‌سازی کالا (حذف نرم)
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: product:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('product:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی کالا (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'کالا غیرفعال شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.productsService.remove(id, companyId, userId);
  }
}