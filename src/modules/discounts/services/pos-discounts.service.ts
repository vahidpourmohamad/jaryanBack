import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ApplyDiscountDto } from '../dto/apply-discount.dto';

@Injectable()
export class PosDiscountsService {
  constructor(private readonly dataSource: DataSource) {}

  private async callFn(sql: string, params: any[]): Promise<any> {
    const rows = await this.dataSource.query(sql, params);
    return rows[0]?.result ?? null;
  }

  /** تخفیف مؤثر روی یک کالا (برای نمایش در سبد) */
  async getEffective(companyId: string, productId: string, date?: string) {
    return this.callFn(
      `SELECT public.get_effective_discount($1, $2, $3::date) AS result`,
      [companyId, productId, date ?? null],
    );
  }

  /**
   * اعمال تخفیف برنده روی یک ردیف فاکتور.
   * idempotent: اگر invoice_item_id تکراری باشد، همان نتیجه قبلی برگردانده می‌شود.
   */
  async apply(companyId: string, dto: ApplyDiscountDto) {
    const result = await this.callFn(
      `SELECT public.apply_smart_discount($1,$2,$3,$4,$5,$6,$7::date) AS result`,
      [
        companyId,
        dto.product_id,
        dto.quantity,
        dto.unit_price,
        dto.invoice_id ?? null,
        dto.invoice_item_id ?? null,
        dto.date ?? null,
      ],
    );
    if (!result) {
      throw new BadRequestException('اعمال تخفیف انجام نشد');
    }
    // applied=false حالت‌های طبیعی دارند (NO_DISCOUNT, MASTER_SWITCH_OFF, ...)
    // این‌ها خطا نیستند؛ مستقیم برگردانده می‌شوند تا POS بتواند با 0 کار کند
    return result;
  }

  /** لغو همه تخفیف‌های یک فاکتور (هنگام cancel فاکتور) */
  async cancelForInvoice(invoiceId: string) {
    return this.callFn(
      `SELECT public.cancel_discount_applications($1) AS result`,
      [invoiceId],
    );
  }

  /** لغو تخفیف یک ردیف فاکتور (هنگام مرجوعی یک قلم) */
  async cancelForItem(invoiceItemId: string) {
    return this.callFn(
      `SELECT public.cancel_discount_application_item($1) AS result`,
      [invoiceItemId],
    );
  }

  /** بنرهای POS برای «حس تخفیف‌فروشی» */
  async getBanners(companyId: string) {
    return this.callFn(
      `SELECT public.get_pos_discount_banners($1) AS result`, [companyId],
    );
  }
}