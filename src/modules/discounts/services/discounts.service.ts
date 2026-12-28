import {
  Injectable, NotFoundException, BadRequestException, Logger,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { QuickSetupRollingDto } from '../dto/quick-setup-rolling.dto';
import { CreatePromoDto } from '../dto/create-promo.dto';
import { SetProductDiscountDto } from '../dto/set-product-discount.dto';
import { ActivateManualDto } from '../dto/activate-manual.dto';
import { UpdateSettingsDto } from '../dto/update-settings.dto';

@Injectable()
export class DiscountsService {
  private readonly logger = new Logger(DiscountsService.name);

  constructor(private readonly dataSource: DataSource) {}

  // ═══════════════════════════════════════════════════════════════════════
  // گاردهای کمکی
  // ═══════════════════════════════════════════════════════════════════════

  /** اطمینان از اینکه کمپین متعلق به شرکت فعلی است */
  private async verifyCampaignOwnership(
    campaignId: string, companyId: string,
  ): Promise<{ id: string; company_id: string; discount_mode: string }> {
    const rows = await this.dataSource.query(
      `SELECT id, company_id, discount_mode
         FROM public.discount_campaigns
        WHERE id = $1 AND company_id = $2 AND is_enabled = true`,
      [campaignId, companyId],
    );
    if (!rows.length) {
      throw new NotFoundException('کمپین یافت نشد یا متعلق به این شرکت نیست');
    }
    return rows[0];
  }

  /** اگر تابع SQL success=false برگرداند → BadRequest با پیام تمیز */
  private assertSuccess(result: any, fallback = 'خطا در انجام عملیات'): any {
    if (result && result.success === false) {
      throw new BadRequestException(result.message || fallback);
    }
    return result;
  }

  private async callFn(sql: string, params: any[]): Promise<any> {
    const rows = await this.dataSource.query(sql, params);
    return rows[0]?.result ?? null;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // راه‌اندازی rolling (چرخشی هوشمند)
  // ═══════════════════════════════════════════════════════════════════════

  async quickSetupRolling(
    companyId: string, dto: QuickSetupRollingDto, userId: string,
  ) {
    const result = await this.callFn(
      `SELECT public.quick_setup_rolling_discounts($1, $2, $3, $4, $5) AS result`,
      [
        companyId,
        dto.preset ?? 'balanced',
        dto.budget_percent ?? null,
        dto.min_products ?? null,
        userId,
      ],
    );
    return this.assertSuccess(result, 'راه‌اندازی تخفیف چرخشی انجام نشد');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // کمپین promo (تبلیغاتی زمان‌دار)
  // ═══════════════════════════════════════════════════════════════════════

  async createPromo(companyId: string, dto: CreatePromoDto, userId: string) {
    const result = await this.callFn(
      `SELECT public.quick_create_promo_campaign($1,$2,$3,$4,$5,$6,$7,$8) AS result`,
      [
        companyId,
        dto.name,
        dto.start_date,
        dto.end_date,
        dto.preset ?? 'festival',
        dto.budget_percent ?? null,
        userId,
        dto.activate ?? false,
      ],
    );
    return this.assertSuccess(result, 'ساخت کمپین انجام نشد');
  }

  async previewCampaign(campaignId: string, companyId: string) {
    await this.verifyCampaignOwnership(campaignId, companyId);
    const result = await this.callFn(
      `SELECT public.calculate_smart_discounts($1, true, NULL) AS result`,
      [campaignId],
    );
    return this.assertSuccess(result, 'پیش‌نمایش انجام نشد');
  }

  async setCampaignActive(
    campaignId: string, active: boolean, companyId: string, userId: string,
  ) {
    await this.verifyCampaignOwnership(campaignId, companyId);
    const result = await this.callFn(
      `SELECT public.set_discount_campaign_active($1, $2, $3) AS result`,
      [campaignId, active, userId],
    );
    return this.assertSuccess(result, 'فعال/غیرفعال‌سازی انجام نشد');
  }

  async rotateCampaign(campaignId: string, companyId: string, userId: string) {
    await this.verifyCampaignOwnership(campaignId, companyId);
    const result = await this.callFn(
      `SELECT public.rotate_rolling_campaign($1, $2) AS result`,
      [campaignId, userId],
    );
    return this.assertSuccess(result, 'چرخش انجام نشد');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // تخفیف دستی روی کالای خاص
  // ═══════════════════════════════════════════════════════════════════════

  async activateManual(
    companyId: string, dto: ActivateManualDto, userId: string,
  ) {
    const result = await this.callFn(
      `SELECT public.activate_manual_discount($1,$2,$3,$4,$5,$6,$7,$8) AS result`,
      [
        companyId,
        dto.product_id,
        dto.percent,
        dto.start_date,
        dto.end_date,
        userId,
        dto.allow_below_cost ?? false,
        dto.note ?? null,
      ],
    );
    return this.assertSuccess(result, 'تخفیف دستی فعال نشد');
  }

  async removeManual(companyId: string, productId: string, userId: string) {
    const result = await this.callFn(
      `SELECT public.remove_manual_discount($1, $2, $3) AS result`,
      [companyId, productId, userId],
    );
    return this.assertSuccess(result, 'حذف تخفیف دستی انجام نشد');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // تخفیف روی کالا داخل کمپین (promo/rolling/manual)
  // ═══════════════════════════════════════════════════════════════════════

  async setProductDiscount(
    campaignId: string, dto: SetProductDiscountDto,
    companyId: string, userId: string,
  ) {
    await this.verifyCampaignOwnership(campaignId, companyId);
    const result = await this.callFn(
      `SELECT public.set_product_discount($1,$2,$3,$4,$5,$6,$7,$8) AS result`,
      [
        campaignId,
        dto.product_id,
        dto.percent,
        dto.starts_on ?? null,
        dto.ends_on ?? null,
        userId,
        dto.allow_below_cost ?? false,
        dto.note ?? null,
      ],
    );
    return this.assertSuccess(result, 'ثبت تخفیف کالا انجام نشد');
  }

  async removeProductDiscount(
    campaignId: string, productId: string, companyId: string, userId: string,
  ) {
    await this.verifyCampaignOwnership(campaignId, companyId);
    const result = await this.callFn(
      `SELECT public.remove_product_discount($1, $2, $3) AS result`,
      [campaignId, productId, userId],
    );
    return this.assertSuccess(result, 'حذف تخفیف کالا انجام نشد');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // کلید خاموشی + توقف موقت + تنظیمات
  // ═══════════════════════════════════════════════════════════════════════

  async setMasterSwitch(companyId: string, enabled: boolean, userId: string) {
    const result = await this.callFn(
      `SELECT public.set_discount_master_switch($1, $2, $3) AS result`,
      [companyId, enabled, userId],
    );
    return this.assertSuccess(result, 'تغییر وضعیت سراسری انجام نشد');
  }

  async pauseUntil(companyId: string, until: string, userId: string) {
    const result = await this.callFn(
      `SELECT public.pause_discounts_until($1, $2::timestamptz, $3) AS result`,
      [companyId, until, userId],
    );
    return this.assertSuccess(result, 'توقف موقت انجام نشد');
  }

  async updateSettings(
    companyId: string, dto: UpdateSettingsDto, userId: string,
  ) {
    const result = await this.callFn(
      `SELECT public.update_discount_settings($1,$2,$3,$4,$5,$6,$7) AS result`,
      [
        companyId,
        dto.timezone ?? null,
        dto.default_budget_percent ?? null,
        dto.min_visible ?? null,
        dto.cooldown_days ?? null,
        dto.rotation_days ?? null,
        userId,
      ],
    );
    return this.assertSuccess(result, 'به‌روزرسانی تنظیمات انجام نشد');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // داشبورد + گزارش‌ها
  // ═══════════════════════════════════════════════════════════════════════

  async getDashboard(companyId: string) {
    return this.callFn(
      `SELECT public.get_discount_dashboard($1) AS result`, [companyId],
    );
  }

  async getCampaignReport(campaignId: string, companyId: string) {
    await this.verifyCampaignOwnership(campaignId, companyId);
    return this.callFn(
      `SELECT public.get_campaign_report($1) AS result`, [campaignId],
    );
  }

  async getDailySavings(companyId: string, date?: string) {
    return this.callFn(
      `SELECT public.get_daily_discount_savings($1, $2::date) AS result`,
      [companyId, date ?? null],
    );
  }
  async getDiscountProductsTable(
  companyId: string,
  opts: {
    filter: string;
    search?: string;
    limit: number;
    offset: number;
  },
) {
  const allowedFilters = ['all', 'needs_print', 'promo', 'rolling', 'manual'];
  const filter = allowedFilters.includes(opts.filter) ? opts.filter : 'all';
  const limit = Math.max(1, Math.min(opts.limit, 500));
  const offset = Math.max(0, opts.offset);
  const search =
    opts.search && opts.search.trim().length > 0 ? opts.search.trim() : null;

  const rows = await this.dataSource.query(
    `SELECT public.get_discount_products_table($1, $2, $3, $4, $5) AS result`,
    [companyId, filter, search, limit, offset],
  );
  return (
    rows[0]?.result ?? {
      success: false,
      summary: {
        total_discounted: 0,
        needs_print_count: 0,
        by_mode: {},
        pending_removal_count: 0,
      },
      items: [],
      pending_removal_items: [],
    }
  );
}

// ═══════════════ علامت‌گذاری چاپ‌شده ═══════════════

async markLabelsPrinted(
  companyId: string,
  productIds: string[],
  userId: string,
) {
  const rows = await this.dataSource.query(
    `SELECT public.mark_discount_labels_printed($1, $2::uuid[], $3) AS result`,
    [companyId, productIds, userId],
  );
  const result = rows[0]?.result;
  return this.assertSuccess(result, 'علامت‌گذاری چاپ انجام نشد');
}

// ═══════════════ پاک کردن علامت چاپ ═══════════════

async clearLabelPrints(companyId: string, productIds: string[]) {
  const rows = await this.dataSource.query(
    `SELECT public.clear_discount_label_print($1, $2::uuid[]) AS result`,
    [companyId, productIds],
  );
  const result = rows[0]?.result;
  return this.assertSuccess(result, 'پاک کردن علامت چاپ انجام نشد');
}
}