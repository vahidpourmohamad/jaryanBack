import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CatalogFiltersDto } from './dto/catalog-filters.dto';

@Injectable()
export class CatalogService {
  constructor(private readonly dataSource: DataSource) {}

  async search(filters: CatalogFiltersDto) {
    const page   = filters.page  || 1;
    const limit  = filters.limit || 20;
    const offset = (page - 1) * limit;

    const params: any[] = [];
    const where: string[] = [];

    if (filters.q) {
      params.push(`%${filters.q}%`);
      params.push(filters.q);
      where.push(
        `(product_name ILIKE $${params.length - 1}
          OR product_name_en ILIKE $${params.length - 1}
          OR gs1_barcode = $${params.length}
          OR national_barcode = $${params.length})`,
      );
    }
    if (filters.category_id) {
      params.push(filters.category_id);
      where.push(`category_id = $${params.length}`);
    }
    if (filters.distributor_id) {
      params.push(filters.distributor_id);
      where.push(`distributor_id = $${params.length}`);
    }
    if (filters.only_in_stock) {
      where.push(`stock_status IN ('in_stock','low')`);
    }
    if (filters.only_returnable) {
      where.push(`effective_is_returnable = true`);
    }
    if (filters.only_promo) {
      where.push(
        `promo_price IS NOT NULL AND (promo_valid_until IS NULL OR promo_valid_until > now())`,
      );
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const countRows = await this.dataSource.query(
      `SELECT COUNT(*)::int AS c FROM v_distributor_catalog ${whereSql}`,
      params,
    );

    params.push(limit, offset);
    const items = await this.dataSource.query(
      `SELECT offer_id, distributor_id, distributor_code, distributor_name,
              distributor_verified,
              global_product_id, product_name, product_name_en,
              main_image_url, category_id, gs1_barcode, national_barcode,
              base_unit, weight_grams,
              effective_price_rial, price_rial,
              promo_price, promo_label, promo_valid_until, tax_rate,
              effective_payment_terms, effective_shipping_type,
              effective_is_returnable, effective_return_percent,
              default_min_order_amount,
              min_order_qty, max_order_qty, pack_size,
              lead_time_days, stock_status, available_qty, notes,
              rank_score, sponsor_priority, is_sponsored
       FROM v_distributor_catalog
       ${whereSql}
       ORDER BY is_sponsored DESC,
                COALESCE(sponsor_priority, 0) DESC,
                rank_score DESC,
                effective_price_rial ASC,
                distributor_id ASC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );

    const total = countRows[0]?.c || 0;
    return {
      items, total, page, limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async productOffers(globalProductId: string) {
    const product = await this.dataSource.query(
      `SELECT id, name, name_en, description, main_image_url,
              gs1_barcode, national_barcode, base_unit, weight_grams,
              category_id, country_of_origin, tax_rate
       FROM global_products
       WHERE id = $1 AND is_enabled = true`,
      [globalProductId],
    );
    if (!product.length) return { product: null, offers: [] };

    const offers = await this.dataSource.query(
      `SELECT offer_id, distributor_id, distributor_code, distributor_name,
              distributor_verified,
              effective_price_rial, price_rial,
              promo_price, promo_label, promo_valid_until, tax_rate,
              effective_payment_terms, effective_shipping_type,
              effective_is_returnable, effective_return_percent,
              default_min_order_amount,
              min_order_qty, max_order_qty, pack_size,
              lead_time_days, stock_status, available_qty, notes,
              rank_score, sponsor_priority, is_sponsored,global_product_id
       FROM v_distributor_catalog
       WHERE global_product_id = $1
       ORDER BY is_sponsored DESC,
                COALESCE(sponsor_priority, 0) DESC,
                rank_score DESC,
                effective_price_rial ASC`,
      [globalProductId],
    );

    return { product: product[0], offers };
  }
}