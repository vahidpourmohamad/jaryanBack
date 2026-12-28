import {
  Injectable, BadRequestException, NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderFiltersDto } from './dto/order-filters.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly dataSource: DataSource) {}

  // ─── CREATE draft
  async create(dto: CreateOrderDto, companyId: string, userId: string) {
    const dist = await this.dataSource.query(
      `SELECT id, name, is_enabled, is_verified
       FROM global_distributors WHERE id = $1`,
      [dto.distributor_id],
    );
    if (!dist.length || !dist[0].is_enabled) {
      throw new BadRequestException('توزیع‌کننده یافت نشد یا غیرفعال است');
    }
    if (!dist[0].is_verified) {
      throw new BadRequestException('توزیع‌کننده تأییدنشده قابل سفارش نیست');
    }

    const orderRows = await this.dataSource.query(
      `INSERT INTO marketplace_orders
         (buyer_company_id, distributor_id, status, source,
          requested_delivery_date, buyer_notes, created_by)
       VALUES ($1, $2, 'draft', 'manual', $3, $4, $5)
       RETURNING id, order_number`,
      [
        companyId, dto.distributor_id,
        dto.requested_delivery_date || null,
        dto.buyer_notes || null,
        userId,
      ],
    );
    const order = orderRows[0];

    try {
      for (const item of dto.items) {
        await this.dataSource.query(
          `INSERT INTO marketplace_order_items
             (order_id, global_product_id, local_product_id, offer_id,
              requested_qty, buyer_unit_price, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            order.id, item.global_product_id,
            item.local_product_id || null,
            item.offer_id || null,
            item.requested_qty,
            item.buyer_unit_price ?? null,
            item.notes || null,
          ],
        );
      }
      await this.logStatus(
        order.id, null, 'draft',
        'buyer_user', userId, null, 'ایجاد پیش‌نویس سفارش',
      );
    } catch (e) {
      await this.dataSource.query(
        `DELETE FROM marketplace_orders WHERE id = $1`, [order.id],
      );
      throw e;
    }

    return this.findOne(order.id, companyId);
  }

  // ─── SUBMIT
  async submit(orderId: string, companyId: string, userId: string) {
    const order = await this.findRawOrder(orderId, companyId);
    if (order.status !== 'draft') {
      throw new BadRequestException('فقط پیش‌نویس قابل ارسال است');
    }
    const items = await this.dataSource.query(
      `SELECT COUNT(*)::int AS c FROM marketplace_order_items
       WHERE order_id = $1 AND is_enabled = true`,
      [orderId],
    );
    if (!items[0]?.c) {
      throw new BadRequestException('سفارش بدون آیتم قابل ارسال نیست');
    }

    await this.recalcSubtotal(orderId);

    await this.dataSource.query(
      `UPDATE marketplace_orders
       SET status = 'submitted', submitted_at = now(), updated_by = $2
       WHERE id = $1`,
      [orderId, userId],
    );
    await this.logStatus(
      orderId, 'draft', 'submitted',
      'buyer_user', userId, null, 'ارسال سفارش به توزیع‌کننده',
    );

    return this.findOne(orderId, companyId);
  }

  // ─── CANCEL
  async cancel(orderId: string, companyId: string, userId: string, reason?: string) {
    const order = await this.findRawOrder(orderId, companyId);
    if (['delivered', 'cancelled', 'shipped'].includes(order.status)) {
      throw new BadRequestException(
        `سفارش در وضعیت ${order.status} قابل لغو نیست`,
      );
    }

    await this.dataSource.query(
      `UPDATE marketplace_orders
       SET status = 'cancelled', cancelled_at = now(),
           cancel_reason = $2, updated_by = $3
       WHERE id = $1`,
      [orderId, reason || null, userId],
    );
    await this.logStatus(
      orderId, order.status, 'cancelled',
      'buyer_user', userId, null, reason || 'لغو توسط سوپرمارکت',
    );

    return this.findOne(orderId, companyId);
  }

  // ─── MARK DELIVERED (اطلاعی)
  async markDelivered(
    orderId: string, companyId: string, userId: string,
    items: Array<{ item_id: string; received_qty: number }>,
  ) {
    const order = await this.findRawOrder(orderId, companyId);
    if (!['shipped', 'partially_delivered', 'confirmed'].includes(order.status)) {
      throw new BadRequestException(
        `سفارش در وضعیت ${order.status} قابل علامت‌گذاری به‌عنوان تحویل‌شده نیست`,
      );
    }

    for (const it of items) {
      await this.dataSource.query(
        `UPDATE marketplace_order_items
         SET received_qty = $2, updated_at = now()
         WHERE id = $1 AND order_id = $3`,
        [it.item_id, it.received_qty, orderId],
      );
    }

    const totalItems = await this.dataSource.query(
      `SELECT COUNT(*)::int AS c,
              COUNT(*) FILTER (WHERE received_qty > 0)::int AS received
       FROM marketplace_order_items
       WHERE order_id = $1 AND is_enabled = true AND is_rejected = false`,
      [orderId],
    );
    const allReceived =
      totalItems[0].c > 0 && totalItems[0].received === totalItems[0].c;
    const newStatus = allReceived ? 'delivered' : 'partially_delivered';

    await this.dataSource.query(
      `UPDATE marketplace_orders
       SET status = $2,
           delivered_at = CASE WHEN $2 = 'delivered' THEN now() ELSE delivered_at END,
           updated_by = $3
       WHERE id = $1`,
      [orderId, newStatus, userId],
    );
    await this.logStatus(
      orderId, order.status, newStatus,
      'buyer_user', userId, null,
      allReceived ? 'تحویل کامل' : 'تحویل ناقص',
    );

    return this.findOne(orderId, companyId);
  }

  // ─── LIST
  async list(companyId: string, filters: OrderFiltersDto) {
    const page   = filters.page  || 1;
    const limit  = filters.limit || 20;
    const offset = (page - 1) * limit;

    const params: any[] = [companyId];
    const where: string[] = ['o.buyer_company_id = $1', 'o.is_enabled = true'];

    if (filters.status) {
      params.push(filters.status);
      where.push(`o.status = $${params.length}`);
    }
    if (filters.distributor_id) {
      params.push(filters.distributor_id);
      where.push(`o.distributor_id = $${params.length}`);
    }

    const whereSql = where.join(' AND ');
    const sortBy =
      ['created_at', 'updated_at', 'total_amount', 'status'].includes(filters.sortBy || '')
        ? filters.sortBy
        : 'created_at';
    const sortOrder = filters.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    const totalRows = await this.dataSource.query(
      `SELECT COUNT(*)::int AS c FROM marketplace_orders o WHERE ${whereSql}`,
      params,
    );
    params.push(limit, offset);
    const items = await this.dataSource.query(
      `SELECT o.*, gd.name AS distributor_name, gd.code AS distributor_code
       FROM marketplace_orders o
       LEFT JOIN global_distributors gd ON gd.id = o.distributor_id
       WHERE ${whereSql}
       ORDER BY o.${sortBy} ${sortOrder}
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );
    const total = totalRows[0]?.c || 0;
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  // ─── FIND ONE
  async findOne(orderId: string, companyId: string) {
    const orderRows = await this.dataSource.query(
      `SELECT o.*, gd.name AS distributor_name, gd.code AS distributor_code
       FROM marketplace_orders o
       LEFT JOIN global_distributors gd ON gd.id = o.distributor_id
       WHERE o.id = $1 AND o.buyer_company_id = $2 AND o.is_enabled = true`,
      [orderId, companyId],
    );
    if (!orderRows.length) throw new NotFoundException('سفارش یافت نشد');

    const items = await this.dataSource.query(
      `SELECT i.*, gp.name AS product_name, gp.name_en AS product_name_en,
              gp.main_image_url, gp.gs1_barcode
       FROM marketplace_order_items i
       LEFT JOIN global_products gp ON gp.id = i.global_product_id
       WHERE i.order_id = $1 AND i.is_enabled = true
       ORDER BY i.created_at ASC`,
      [orderId],
    );
    const history = await this.dataSource.query(
      `SELECT * FROM marketplace_order_status_history
       WHERE order_id = $1 ORDER BY created_at ASC`,
      [orderId],
    );
    return { ...orderRows[0], items, history };
  }

  // ─── HELPERS
  private async findRawOrder(orderId: string, companyId: string) {
    const rows = await this.dataSource.query(
      `SELECT * FROM marketplace_orders
       WHERE id = $1 AND buyer_company_id = $2 AND is_enabled = true`,
      [orderId, companyId],
    );
    if (!rows.length) throw new NotFoundException('سفارش یافت نشد');
    return rows[0];
  }

  private async recalcSubtotal(orderId: string) {
    const rows = await this.dataSource.query(
      `SELECT COALESCE(SUM(
                COALESCE(confirmed_qty, requested_qty)
                * COALESCE(confirmed_unit_price, buyer_unit_price, 0)
              ), 0)::bigint AS subtotal
       FROM marketplace_order_items
       WHERE order_id = $1 AND is_enabled = true AND is_rejected = false`,
      [orderId],
    );
    await this.dataSource.query(
      `UPDATE marketplace_orders SET subtotal = $2 WHERE id = $1`,
      [orderId, rows[0]?.subtotal || 0],
    );
  }

  private async logStatus(
    orderId: string,
    from: string | null,
    to: string,
    byType: 'buyer_user' | 'distributor_user' | 'system' | 'admin',
    byId: string | null,
    byName: string | null,
    notes: string | null,
  ) {
    await this.dataSource.query(
      `INSERT INTO marketplace_order_status_history
         (order_id, from_status, to_status, changed_by_type,
          changed_by_id, changed_by_name, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [orderId, from, to, byType, byId, byName, notes],
    );
  }
}