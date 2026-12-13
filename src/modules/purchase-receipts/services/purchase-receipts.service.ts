// src/modules/purchase-receipts/services/purchase-receipts.service.ts

import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreatePurchaseReceiptDto } from '../dto/create-purchase-receipt.dto';

@Injectable()
export class PurchaseReceiptsService {
  private readonly logger = new Logger(PurchaseReceiptsService.name);

  constructor(private readonly dataSource: DataSource) {}

  async create(dto: CreatePurchaseReceiptDto, companyId: string, userId: string) {
    const payload = {
      company_id:     companyId,
      distributor_id: dto.distributor_id,
      warehouse_id:   dto.warehouse_id,
      receipt_date:   dto.receipt_date ?? null,
      description:    dto.description ?? null,
      created_by:     userId,
     items: dto.items.map((it) => ({
  product_id:        it.product_id,
  quantity:          it.quantity,
  unit_price:        it.unit_price,
  total_price:       it.total_price ?? null,  // ⭐ جدید
  sale_price:        it.sale_price ?? null,
  discount:          it.discount ?? '0',
  vat_rate:          it.vat_rate ?? '0',      // ⭐ پیش‌فرض 0 (سوپر مارکت)
  production_date:   it.production_date ?? null,
  expiry_date:       it.expiry_date ?? null,
  batch_number:      it.batch_number ?? null,
  damaged_quantity:  it.damaged_quantity ?? '0',
  description:       it.description ?? null,
})),
    };

    const result = await this.dataSource.query(
      `SELECT public.process_purchase_receipt($1::jsonb) AS result`,
      [JSON.stringify(payload)],
    );

    const response = result?.[0]?.result;
    if (!response?.success) {
      this.logger.warn(`purchase-receipt failed: ${response?.message}`);
      throw new BadRequestException({
        code:    response?.code ?? 'UNKNOWN',
        message: response?.message ?? 'خطا در ثبت دریافت کالا',
        details: response,
      });
    }
    return response;
  }
}