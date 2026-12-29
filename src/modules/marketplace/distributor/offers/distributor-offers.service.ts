import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UpsertOfferDto } from './dto/upsert-offer.dto';

@Injectable()
export class DistributorOffersService {
  constructor(private readonly dataSource: DataSource) {}

async getOneOffer(offerId: string) {

    const items = await this.dataSource.query(
      `SELECT o.*, gp.name AS product_name, gp.name_en AS product_name_en,
              gp.main_image_url, gp.gs1_barcode, gp.national_barcode, gp.base_unit
       FROM global_distributor_product_offers o
       JOIN global_products gp ON gp.id = o.global_product_id
       WHERE o.id = $1
       ORDER BY o.updated_at DESC`,
      [offerId],
    );

   
    return { items };
  }

  async list(distributorId: string, page = 1, limit = 20, search?: string) {
    const offset = (page - 1) * limit;
    const params: any[] = [distributorId];
    let searchClause = '';

    if (search) {
      params.push(`%${search}%`, search);
      searchClause =
        ` AND (gp.name ILIKE $${params.length - 1}
            OR gp.name_en ILIKE $${params.length - 1}
            OR gp.gs1_barcode = $${params.length})`;
    }

    const totalRows = await this.dataSource.query(
      `SELECT COUNT(*)::int AS c
       FROM global_distributor_product_offers o
       JOIN global_products gp ON gp.id = o.global_product_id
       WHERE o.distributor_id = $1${searchClause}`,
      params,
    );

    params.push(limit, offset);
    const items = await this.dataSource.query(
      `SELECT o.*, gp.name AS product_name, gp.name_en AS product_name_en,
              gp.main_image_url, gp.gs1_barcode, gp.national_barcode, gp.base_unit
       FROM global_distributor_product_offers o
       JOIN global_products gp ON gp.id = o.global_product_id
       WHERE o.distributor_id = $1${searchClause}
       ORDER BY o.updated_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );

    const total = totalRows[0]?.c || 0;
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async upsert(
    distributorId: string,
    globalProductId: string,
    dto: UpsertOfferDto,
    userId?: string,
  ) {
    const link = await this.dataSource.query(
      `SELECT 1 FROM global_distributor_products
       WHERE distributor_id = $1
         AND global_product_id = $2
         AND is_enabled = true`,
      [distributorId, globalProductId],
    );
    if (!link.length) {
      throw new BadRequestException(
        'این محصول به کاتالوگ شما متصل نیست یا غیرفعال است',
      );
    }

    const result = await this.dataSource.query(
      `INSERT INTO global_distributor_product_offers
         (distributor_id, global_product_id, price_rial, tax_rate,
          promo_label, promo_price, promo_valid_until,
          min_order_qty, max_order_qty, pack_size,
          stock_status, available_qty, lead_time_days,
          shipping_type, payment_terms,
          is_returnable, return_percent, notes,
          is_active, created_by)
       VALUES ($1, $2, $3, COALESCE($4, 0),
               $5, $6, $7,
               COALESCE($8, 1), $9, COALESCE($10, 1),
               COALESCE($11, 'in_stock'), $12, COALESCE($13, 0),
               $14, $15,
               $16, $17, $18,
               COALESCE($19, true), $20)
       ON CONFLICT (distributor_id, global_product_id)
       DO UPDATE SET
         price_rial        = EXCLUDED.price_rial,
         tax_rate          = EXCLUDED.tax_rate,
         promo_label       = EXCLUDED.promo_label,
         promo_price       = EXCLUDED.promo_price,
         promo_valid_until = EXCLUDED.promo_valid_until,
         min_order_qty     = EXCLUDED.min_order_qty,
         max_order_qty     = EXCLUDED.max_order_qty,
         pack_size         = EXCLUDED.pack_size,
         stock_status      = EXCLUDED.stock_status,
         available_qty     = EXCLUDED.available_qty,
         lead_time_days    = EXCLUDED.lead_time_days,
         shipping_type     = EXCLUDED.shipping_type,
         payment_terms     = EXCLUDED.payment_terms,
         is_returnable     = EXCLUDED.is_returnable,
         return_percent    = EXCLUDED.return_percent,
         notes             = EXCLUDED.notes,
         is_active         = EXCLUDED.is_active,
         updated_at        = now()
       RETURNING *`,
      [
        distributorId, globalProductId, dto.price_rial, dto.tax_rate ?? null,
        dto.promo_label ?? null, dto.promo_price ?? null, dto.promo_valid_until ?? null,
        dto.min_order_qty ?? null, dto.max_order_qty ?? null, dto.pack_size ?? null,
        dto.stock_status ?? null, dto.available_qty ?? null, dto.lead_time_days ?? null,
        dto.shipping_type ?? null, dto.payment_terms ?? null,
        dto.is_returnable ?? null, dto.return_percent ?? null, dto.notes ?? null,
        dto.is_active ?? null, userId ?? null,
      ],
    );
    return result[0];
  }

  async remove(distributorId: string, offerId: string) {
    const result = await this.dataSource.query(
      `UPDATE global_distributor_product_offers
       SET is_active = false, updated_at = now()
       WHERE id = $1 AND distributor_id = $2
       RETURNING id`,
      [offerId, distributorId],
    );
    if (!result.length) throw new NotFoundException('پیشنهاد یافت نشد');
    return { id: offerId, is_active: false };
  }
}