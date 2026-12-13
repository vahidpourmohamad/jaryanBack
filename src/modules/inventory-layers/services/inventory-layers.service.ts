// src/modules/inventory-layers/services/inventory-layers.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ProductLayersQueryDto } from '../dto/product-layers-query.dto';
import { ExpiringQueryDto } from '../dto/expiring-query.dto';

@Injectable()
export class InventoryLayersService {
  private readonly logger = new Logger(InventoryLayersService.name);

  constructor(private readonly dataSource: DataSource) {}

  // ===========================================================================
  // لایه‌های یک محصول در یک انبار (FEFO)
  // ===========================================================================
  async getProductLayers(
    companyId: string,
    productId: string,
    query: ProductLayersQueryDto,
  ) {
    const warehouseId = query.warehouse_id ?? null;
    const includeZero = query.include_zero === true;

    const rows = await this.dataSource.query(
      `SELECT * FROM public.get_product_inventory_layers($1, $2, $3, $4)`,
      [companyId, productId, warehouseId, includeZero],
    );

    // جمع موجودی و ارزش
    const totals = rows.reduce(
      (acc: any, r: any) => {
        acc.remaining_quantity += Number(r.remaining_quantity);
        acc.remaining_value    += Number(r.remaining_value);
        if (r.is_expired) acc.expired_quantity += Number(r.remaining_quantity);
        if (r.status_label === 'نزدیک انقضا') {
          acc.near_expiry_quantity += Number(r.remaining_quantity);
        }
        return acc;
      },
      {
        remaining_quantity: 0,
        remaining_value: 0,
        expired_quantity: 0,
        near_expiry_quantity: 0,
      },
    );

    return {
      product_id: productId,
      warehouse_id: warehouseId,
      layers: rows,
      totals,
      layer_count: rows.length,
    };
  }

  // ===========================================================================
  // اقلام منقضی / نزدیک انقضا
  // ===========================================================================
  async getExpiring(companyId: string, query: ExpiringQueryDto) {
    const days       = query.days_ahead ?? 30;
    const includeExp = query.include_expired ?? true;
    const warehouse  = query.warehouse_id ?? null;

    const rows = await this.dataSource.query(
      `SELECT * FROM public.get_expiring_inventory($1, $2, $3, $4)`,
      [companyId, days, includeExp, warehouse],
    );

    const totals = rows.reduce(
      (acc: any, r: any) => {
        acc.total_value += Number(r.total_value);
        if (r.is_expired) {
          acc.expired_value    += Number(r.total_value);
          acc.expired_count    += 1;
        } else {
          acc.near_expiry_value += Number(r.total_value);
          acc.near_expiry_count += 1;
        }
        return acc;
      },
      {
        total_value: 0,
        expired_value: 0,
        expired_count: 0,
        near_expiry_value: 0,
        near_expiry_count: 0,
      },
    );

    return {
      days_ahead: days,
      include_expired: includeExp,
      warehouse_id: warehouse,
      items: rows,
      totals: { ...totals, item_count: rows.length },
    };
  }
}