// src/modules/inventory-write-offs/services/inventory-write-offs.service.ts

import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LossDto } from '../dto/loss.dto';
import { ToTempDto } from '../dto/to-temp.dto';
import { DisposeDto } from '../dto/dispose.dto';
import { ReturnDto } from '../dto/return.dto';

@Injectable()
export class InventoryWriteOffsService {
  private readonly logger = new Logger(InventoryWriteOffsService.name);

  constructor(private readonly dataSource: DataSource) {}

  private async callFunction(fn: string, payload: any): Promise<any> {
    const res = await this.dataSource.query(
      `SELECT public.${fn}($1::jsonb) AS result`,
      [JSON.stringify(payload)],
    );
    const result = res?.[0]?.result;
    if (!result?.success) {
      this.logger.warn(`${fn} failed: ${result?.message}`);
      throw new BadRequestException({
        code: result?.code ?? 'UNKNOWN',
        message: result?.message ?? 'خطا در ثبت',
        details: result,
      });
    }
    return result;
  }
async loss(dto: LossDto, companyId: string, userId: string) {
  return this.callFunction('process_inventory_loss', {
    company_id: companyId,
    warehouse_id: dto.warehouse_id,
    loss_date: dto.loss_date ?? null,
    reason_code: dto.reason_code ?? 'missing',
    reason_notes: dto.reason_notes ?? null,
    created_by: userId,
    source_type: 'inventory_loss',
    items: dto.items.map(i => ({
      product_id: i.product_id,
      quantity: i.quantity,
      layer_id: i.layer_id ?? null,
      unit_cost: i.unit_cost ?? null, 
    })),
  });
}

async toTemp(dto: ToTempDto, companyId: string, userId: string) {
  return this.callFunction('process_write_off_to_temp', {
    company_id: companyId,
    source_warehouse_id: dto.source_warehouse_id,
    target_warehouse_id: dto.target_warehouse_id,
    write_off_date: dto.write_off_date ?? null,
    reason_code: dto.reason_code ?? 'damaged',
    reason_notes: dto.reason_notes ?? null,
    created_by: userId,
    items: dto.items.map(i => ({
      product_id: i.product_id,
      quantity: i.quantity,
      layer_id: i.layer_id ?? null,
      unit_cost: i.unit_cost ?? null, 
    })),
  });
}

async dispose(dto: DisposeDto, companyId: string, userId: string) {
  return this.callFunction('process_inventory_loss', {
    company_id: companyId,
    warehouse_id: dto.warehouse_id,
    loss_date: dto.dispose_date ?? null,
    reason_code: 'expired',
    reason_notes: dto.reason_notes ?? null,
    created_by: userId,
    source_type: 'inventory_dispose',  // ⭐ تمایز
    items: dto.items.map(i => ({
      product_id: i.product_id,
      quantity: i.quantity,
      layer_id: i.layer_id ?? null,
      unit_cost: i.unit_cost ?? null, 
    })),
  });
}

async returnToDistributor(dto: ReturnDto, companyId: string, userId: string) {
  return this.callFunction('process_return_to_distributor', {
    company_id: companyId,
    warehouse_id: dto.warehouse_id,
    distributor_id: dto.distributor_id,
    return_date: dto.return_date ?? null,
    reason_notes: dto.reason_notes ?? null,
    created_by: userId,
    items: dto.items.map(i => ({
      product_id: i.product_id,
      quantity: i.quantity,
      layer_id: i.layer_id ?? null,
      unit_cost: i.unit_cost ?? null, 
    })),
  });
}

  async getNotifications(companyId: string, daysAhead = 30, warehouseId?: string) {
    const res = await this.dataSource.query(
      `SELECT public.get_stocktake_notifications($1, $2, $3) AS result`,
      [companyId, daysAhead, warehouseId ?? null],
    );
    return res?.[0]?.result ?? { summary: {}, items: [] };
  }
}