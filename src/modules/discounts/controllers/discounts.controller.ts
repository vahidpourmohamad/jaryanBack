import {
  Controller, Get, Post, Body, Patch, Param, Delete, Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiOperation, ApiHeader, ApiQuery, ApiResponse, ApiParam,
} from '@nestjs/swagger';
import { DiscountsService } from '../services/discounts.service';
import { QuickSetupRollingDto } from '../dto/quick-setup-rolling.dto';
import { CreatePromoDto } from '../dto/create-promo.dto';
import { ActivateCampaignDto } from '../dto/activate-campaign.dto';
import { SetProductDiscountDto } from '../dto/set-product-discount.dto';
import { ActivateManualDto } from '../dto/activate-manual.dto';
import { PauseDiscountsDto } from '../dto/pause-discounts.dto';
import { MasterSwitchDto } from '../dto/master-switch.dto';
import { UpdateSettingsDto } from '../dto/update-settings.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { LabelProductIdsDto } from '../dto/label-product-ids.dto';

@ApiTags('Discounts (Admin)')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('discounts')
export class DiscountsController {
  constructor(private readonly discountsService: DiscountsService) {}

  // ─── rolling (چرخشی هوشمند) ─────────────────────────────────────────────

  @Post('rolling/setup')
  @Roles('ADMIN', 'MANAGER', 'ACCOUNTANT')
  @RequirePermissions('discount:create')
  @ApiOperation({ summary: 'راه‌اندازی تخفیف چرخشی روزانه با پریست آماده' })
  @ApiResponse({ status: 201, description: 'کمپین چرخشی ساخته/فعال شد' })
  quickSetupRolling(
    @Body() dto: QuickSetupRollingDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.quickSetupRolling(companyId, dto, userId);
  }

  // ─── promo (تبلیغاتی) ──────────────────────────────────────────────────

  @Post('promos')
  @Roles('ADMIN', 'MANAGER', 'ACCOUNTANT')
  @RequirePermissions('discount:create')
  @ApiOperation({ summary: 'ساخت کمپین تبلیغاتی زمان‌دار' })
  createPromo(
    @Body() dto: CreatePromoDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.createPromo(companyId, dto, userId);
  }

  @Get('promos/:id/preview')
  @Roles('ADMIN', 'MANAGER', 'ACCOUNTANT')
  @RequirePermissions('discount:view')
  @ApiOperation({ summary: 'پیش‌نمایش تخصیص بودجه (بدون ذخیره)' })
  @ApiParam({ name: 'id' })
  preview(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.discountsService.previewCampaign(id, companyId);
  }

  @Post('campaigns/:id/activate')
  @Roles('ADMIN', 'MANAGER')
  @RequirePermissions('discount:activate')
  @ApiOperation({ summary: 'فعال یا غیرفعال کردن کمپین' })
  setActive(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ActivateCampaignDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.setCampaignActive(id, dto.active, companyId, userId);
  }

  @Post('campaigns/:id/rotate')
  @Roles('ADMIN', 'MANAGER')
  @RequirePermissions('discount:activate')
  @ApiOperation({ summary: 'چرخش دستی کمپین rolling (موعدش نرسیده ولی می‌خواهیم)' })
  rotate(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.rotateCampaign(id, companyId, userId);
  }

  // ─── manual (تخفیف دستی کالای خاص) ────────────────────────────────────

  @Post('manual')
  @Roles('ADMIN', 'MANAGER', 'ACCOUNTANT')
  @RequirePermissions('discount:update')
  @ApiOperation({ summary: 'تخفیف دستی روی یک کالای خاص (کمپین دستی خودکار ساخته می‌شود)' })
  activateManual(
    @Body() dto: ActivateManualDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.activateManual(companyId, dto, userId);
  }

  @Delete('manual/:productId')
  @Roles('ADMIN', 'MANAGER')
  @RequirePermissions('discount:delete')
  @ApiOperation({ summary: 'حذف تخفیف دستی یک کالا' })
  removeManual(
    @Param('productId', new ParseUUIDPipe()) productId: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.removeManual(companyId, productId, userId);
  }

  // ─── تخفیف کالا در هر کمپین ────────────────────────────────────────────

  @Post('campaigns/:id/products')
  @Roles('ADMIN', 'MANAGER', 'ACCOUNTANT')
  @RequirePermissions('discount:update')
  @ApiOperation({ summary: 'ثبت/ویرایش تخفیف روی یک کالا داخل کمپین' })
  setProductDiscount(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: SetProductDiscountDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.setProductDiscount(id, dto, companyId, userId);
  }

  @Delete('campaigns/:id/products/:productId')
  @Roles('ADMIN', 'MANAGER')
  @RequirePermissions('discount:delete')
  @ApiOperation({ summary: 'حذف تخفیف یک کالا از کمپین' })
  removeProductDiscount(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('productId', new ParseUUIDPipe()) productId: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.removeProductDiscount(id, productId, companyId, userId);
  }

  // ─── کلید خاموشی + تنظیمات ────────────────────────────────────────────

  @Post('master-switch')
  @Roles('ADMIN')
  @RequirePermissions('discount:master')
  @ApiOperation({ summary: 'کلید خاموشی سراسری تخفیفات' })
  masterSwitch(
    @Body() dto: MasterSwitchDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.setMasterSwitch(companyId, dto.enabled, userId);
  }

  @Post('pause')
  @Roles('ADMIN', 'MANAGER')
  @RequirePermissions('discount:master')
  @ApiOperation({ summary: 'توقف موقت تخفیف‌ها تا یک زمان مشخص' })
  pause(
    @Body() dto: PauseDiscountsDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.pauseUntil(companyId, dto.until, userId);
  }

  @Patch('settings')
  @Roles('ADMIN')
  @RequirePermissions('discount:master')
  @ApiOperation({ summary: 'به‌روزرسانی تنظیمات سراسری تخفیف' })
  updateSettings(
    @Body() dto: UpdateSettingsDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.discountsService.updateSettings(companyId, dto, userId);
  }

  // ─── داشبورد + گزارش ───────────────────────────────────────────────────

  @Get('dashboard')
  @Roles('ADMIN', 'MANAGER', 'ACCOUNTANT')
  @RequirePermissions('discount:view')
  @ApiOperation({ summary: 'داشبورد کامل تخفیف‌ها (برای صفحه ادمین)' })
  dashboard(@CurrentCompany() companyId: string) {
    return this.discountsService.getDashboard(companyId);
  }

  @Get('campaigns/:id/report')
  @Roles('ADMIN', 'MANAGER', 'ACCOUNTANT')
  @RequirePermissions('discount:view')
  @ApiOperation({ summary: 'گزارش کمپین (فروش، تخفیف، سود قبل/بعد)' })
  campaignReport(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.discountsService.getCampaignReport(id, companyId);
  }

  @Get('savings')
  @Roles('ADMIN', 'MANAGER', 'ACCOUNTANT')
  @RequirePermissions('discount:view')
  @ApiOperation({ summary: 'گزارش روزانه تخفیفات با سود' })
  @ApiQuery({ name: 'date', required: false, example: '2025-12-16' })
  savings(
    @CurrentCompany() companyId: string,
    @Query('date') date?: string,
  ) {
    return this.discountsService.getDailySavings(companyId, date);
  }
  // این سه endpoint را به DiscountsController اضافه کنید

// ═══════════════ جدول کامل تخفیف‌ها ═══════════════

@Get('table')
@Roles('ADMIN', 'MANAGER', 'ACCOUNTANT')
@RequirePermissions('discount:view')
@ApiOperation({
  summary: 'جدول کامل تخفیف‌های فعلی + وضعیت چاپ لیبل',
})
@ApiQuery({
  name: 'filter',
  required: false,
  enum: ['all', 'needs_print', 'promo', 'rolling', 'manual'],
  description: 'فیلتر جدول',
})
@ApiQuery({
  name: 'search',
  required: false,
  description: 'جستجو در نام کالا / SKU / بارکد',
})
@ApiQuery({
  name: 'limit',
  required: false,
  type: Number,
  description: 'حداکثر ۵۰۰ — پیش‌فرض ۲۰۰',
})
@ApiQuery({
  name: 'offset',
  required: false,
  type: Number,
  description: 'برای صفحه‌بندی',
})
getDiscountTable(
  @CurrentCompany() companyId: string,
  @Query('filter') filter?: string,
  @Query('search') search?: string,
  @Query('limit') limit?: string,
  @Query('offset') offset?: string,
) {
  return this.discountsService.getDiscountProductsTable(companyId, {
    filter: filter ?? 'all',
    search,
    limit: limit ? parseInt(limit, 10) || 200 : 200,
    offset: offset ? parseInt(offset, 10) || 0 : 0,
  });
}

// ═══════════════ علامت‌گذاری چاپ‌شده ═══════════════

@Post('labels/mark-printed')
@Roles('ADMIN', 'MANAGER', 'ACCOUNTANT', 'CASHIER')
@RequirePermissions('discount:update')
@ApiOperation({
  summary:
    'علامت‌گذاری لیبل‌ها به‌عنوان «چاپ‌شده» — بعد از اینکه فروشگاه‌دار لیبل را چاپ کرد',
})
@ApiResponse({ status: 200, description: 'تعداد علامت‌خورده برگردانده می‌شود' })
markLabelsPrinted(
  @Body() dto: LabelProductIdsDto,
  @CurrentCompany() companyId: string,
  @CurrentUser('id') userId: string,
) {
  return this.discountsService.markLabelsPrinted(
    companyId,
    dto.product_ids,
    userId,
  );
}

// ═══════════════ پاک کردن علامت چاپ ═══════════════

@Post('labels/clear')
@Roles('ADMIN', 'MANAGER', 'ACCOUNTANT', 'CASHIER')
@RequirePermissions('discount:update')
@ApiOperation({
  summary:
    'پاک کردن علامت چاپ — وقتی فروشگاه‌دار لیبل را از قفسه برداشت یا می‌خواهد دوباره چاپ کند',
})
clearLabels(
  @Body() dto: LabelProductIdsDto,
  @CurrentCompany() companyId: string,
) {
  return this.discountsService.clearLabelPrints(companyId, dto.product_ids);
}
}