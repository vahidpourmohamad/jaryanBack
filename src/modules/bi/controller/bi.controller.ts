import {
  Controller,
  Get,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { BiService } from '../service/bi.service';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('BI - Business Intelligence')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('bi')
export class BiController {
  constructor(private readonly biService: BiService) {}

  /**
   * دریافت نقدینگی آنی
   * نیاز به مجوز: report:balance_sheet
   */
  @Get('liquidity-summary')
  @RequirePermissions('report:balance_sheet')
  @ApiOperation({ summary: 'نقدینگی آنی' })
  @ApiResponse({ status: 200, description: 'گزارش نقدینگی' })
  getLiquiditySummary(@CurrentCompany() companyId: string) {
    return this.biService.getLiquiditySummary(companyId);
  }

  /**
   * دریافت جریان نقدی ورودی/خروجی
   * نیاز به مجوز: report:income_statement
   */
  @Get('cash-flow-summary')
  @RequirePermissions('report:income_statement')
  @ApiOperation({ summary: 'جریان نقدی ورودی/خروجی' })
  @ApiResponse({ status: 200, description: 'گزارش جریان نقدی' })
  getCashFlowSummary(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.biService.getCashFlowSummary(companyId, fisicalId);
  }

  /**
   * دریافت عمر مطالبات
   * نیاز به مجوز: report:party_account
   */
  @Get('receivables-aging-summary')
  @RequirePermissions('report:party_account')
  @ApiOperation({ summary: 'عمر مطالبات' })
  @ApiResponse({ status: 200, description: 'گزارش عمر مطالبات' })
  getReceivablesAgingSummary(@CurrentCompany() companyId: string) {
    return this.biService.getReceivablesAgingSummary(companyId);
  }

  /**
   * دریافت روند فروش ماهانه
   * نیاز به مجوز: report:sale_by_invoice
   */
  @Get('monthly-sales-trend')
  @RequirePermissions('report:sale_by_invoice')
  @ApiOperation({ summary: 'روند فروش ماهانه' })
  @ApiResponse({ status: 200, description: 'گزارش روند فروش' })
  getMonthlySalesTrend(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.biService.getMonthlySalesTrend(companyId, fisicalId);
  }

  /**
   * دریافت روند خرید ماهانه
   * نیاز به مجوز: report:purchase_by_invoice
   */
  @Get('monthly-purchase-trend')
  @RequirePermissions('report:purchase_by_invoice')
  @ApiOperation({ summary: 'روند خرید ماهانه' })
  @ApiResponse({ status: 200, description: 'گزارش روند خرید' })
  getMonthlyPurchaseTrend(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.biService.getMonthlyPurchaseTrend(companyId, fisicalId);
  }

  /**
   * دریافت حاشیه سود ناخالص
   * نیاز به مجوز: report:income_statement
   */
  @Get('gross-profit-margin')
  @RequirePermissions('report:income_statement')
  @ApiOperation({ summary: 'حاشیه سود ناخالص' })
  @ApiResponse({ status: 200, description: 'گزارش حاشیه سود' })
  getGrossProfitMargin(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.biService.getGrossProfitMargin(companyId, fisicalId);
  }

  /**
   * دریافت تجزیه هزینه‌ها
   * نیاز به مجوز: report:income_statement
   */
  @Get('expense-breakdown')
  @RequirePermissions('report:income_statement')
  @ApiOperation({ summary: 'تجزیه هزینه‌ها' })
  @ApiResponse({ status: 200, description: 'گزارش تجزیه هزینه‌ها' })
  getExpenseBreakdown(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.biService.getExpenseBreakdown(companyId, fisicalId);
  }

  /**
   * دریافت مشتریان برتر از نظر فروش
   * نیاز به مجوز: report:sale_by_invoice
   */
  @Get('top-customers-sales')
  @RequirePermissions('report:sale_by_invoice')
  @ApiOperation({ summary: 'مشتریان برتر از نظر فروش' })
  @ApiResponse({ status: 200, description: 'گزارش مشتریان برتر' })
  getTopCustomersSales(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.biService.getTopCustomersSales(companyId, fisicalId);
  }

  /**
   * دریافت کالاهای پرفروش
   * نیاز به مجوز: report:sale_by_product
   */
  @Get('top-products-sales')
  @RequirePermissions('report:sale_by_product')
  @ApiOperation({ summary: 'کالاهای پرفروش' })
  @ApiResponse({ status: 200, description: 'گزارش کالاهای پرفروش' })
  getTopProductsSales(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.biService.getTopProductsSales(companyId, fisicalId);
  }

  /**
   * دریافت ارزش موجودی کالا
   * نیاز به مجوز: report:stock
   */
  @Get('inventory-value-summary')
  @RequirePermissions('report:stock')
  @ApiOperation({ summary: 'ارزش موجودی کالا' })
  @ApiResponse({ status: 200, description: 'گزارش ارزش موجودی' })
  getInventoryValueSummary(@CurrentCompany() companyId: string) {
    return this.biService.getInventoryValueSummary(companyId);
  }

  /**
   * دریافت سرمایه در گردش خالص
   * نیاز به مجوز: report:balance_sheet
   */
  @Get('net-working-capital')
  @RequirePermissions('report:balance_sheet')
  @ApiOperation({ summary: 'سرمایه در گردش خالص' })
  @ApiResponse({ status: 200, description: 'گزارش سرمایه در گردش' })
  getNetWorkingCapital(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.biService.getNetWorkingCapital(companyId, fisicalId);
  }

  /**
   * دریافت گردش موجودی کالا
   * نیاز به مجوز: report:stock
   */
  @Get('inventory-turnover')
  @RequirePermissions('report:stock')
  @ApiOperation({ summary: 'گردش موجودی کالا' })
  @ApiResponse({ status: 200, description: 'گزارش گردش موجودی' })
  getInventoryTurnover(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.biService.getInventoryTurnover(companyId, fisicalId);
  }

  /**
   * دریافت چک‌های در راه پرداخت شده
   * نیاز به مجوز: cheques:view
   */
  @Get('issued-cheques-in-transit')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'چک‌های در راه پرداخت شده' })
  @ApiResponse({ status: 200, description: 'گزارش چک‌های در راه' })
  getIssuedChequesInTransit(@CurrentCompany() companyId: string) {
    return this.biService.getIssuedChequesInTransit(companyId);
  }

  /**
   * دریافت چک‌های در راه دریافت شده
   * نیاز به مجوز: cheques:view
   */
  @Get('received-cheques-in-transit')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'چک‌های در راه دریافت شده' })
  @ApiResponse({ status: 200, description: 'گزارش چک‌های در راه' })
  getReceivedChequesInTransit(@CurrentCompany() companyId: string) {
    return this.biService.getReceivedChequesInTransit(companyId);
  }

  /**
   * دریافت چک‌های برگشتی
   * نیاز به مجوز: cheques:view
   */
  @Get('bounced-cheques')
  @RequirePermissions('cheques:view')
  @ApiOperation({ summary: 'چک‌های برگشتی' })
  @ApiResponse({ status: 200, description: 'گزارش چک‌های برگشتی' })
  getBouncedCheques(@CurrentCompany() companyId: string) {
    return this.biService.getBouncedCheques(companyId);
  }
}