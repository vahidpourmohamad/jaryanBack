import {
  Injectable, BadRequestException, NotFoundException, ForbiddenException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ConfirmOrderDto, ShipOrderDto } from './dto/confirm-order.dto';

@Injectable()
export class DistributorOrdersService {
  constructor(private readonly dataSource: DataSource) {}

  async list(distributorId: string, status?: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const params: any[] = [distributorId];
    const where: string[] = ['o.distributor_id = $1', 'o.is_enabled = true'];
    if (status) {
      params.push(status);
      where.push(`o.status = $${params.length}`);
    }
    const whereSql = where.join(' AND ');

    const totalRows = await this.dataSource.query(
      `SELECT COUNT(*)::int AS c FROM marketplace_orders o WHERE ${whereSql}`,
      params,
    );
    params.push(limit, offset);
    const items = await this.dataSource.query(
      `SELECT o.*, c.name AS buyer_company_name
       FROM marketplace_orders o
       LEFT JOIN companies c ON c.id = o.buyer_company_id
       WHERE ${whereSql}
       ORDER BY o.submitted_at DESC NULLS LAST, o.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );
    const total = totalRows[0]?.c || 0;
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(orderId: string, distributorId: string) {
    const orderRows = await this.dataSource.query(
      `SELECT o.*, c.name AS buyer_company_name
       FROM marketplace_orders o
       LEFT JOIN companies c ON c.id = o.buyer_company_id
       WHERE o.id = $1 AND o.distributor_id = $2 AND o.is_enabled = true`,
      [orderId, distributorId],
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

  async confirm(orderId: string, distributorId: string, dto: ConfirmOrderDto) {
    const order = await this.assertOwnership(orderId, distributorId);
    if (!['submitted', 'under_review'].includes(order.status)) {
      throw new BadRequestException(
        `سفارش در وضعیت ${order.status} قابل تأیید نیست`,
      );
    }

    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    try {
      for (const it of dto.items) {
        const existing = await qr.query(
          `SELECT * FROM marketplace_order_items
           WHERE id = $1 AND order_id = $2 AND is_enabled = true`,
          [it.item_id, orderId],
        );
        if (!existing.length) {
          throw new BadRequestException(`آیتم ${it.item_id} یافت نشد`);
        }
        const row = existing[0];

        const confirmedQty =
          it.is_rejected ? null : (it.confirmed_qty ?? row.requested_qty);
        const confirmedPrice =
          it.is_rejected ? null : (it.confirmed_unit_price ?? row.buyer_unit_price);
        const discount = it.discount_amount ?? 0;
        const taxRate = it.tax_rate ?? row.tax_rate ?? 0;

        let lineTotal: number | null = null;
        if (!it.is_rejected) {
          if (confirmedPrice == null) {
            throw new BadRequestException(
              `قیمت تأییدشده برای آیتم ${it.item_id} وارد نشده`,
            );
          }
          const gross = Number(confirmedQty) * Number(confirmedPrice) - Number(discount);
          const vat = gross * Number(taxRate) / 100;
          lineTotal = Math.round(gross + vat);
        }

        await qr.query(
          `UPDATE marketplace_order_items SET
             confirmed_qty        = $2,
             confirmed_unit_price = $3,
             discount_amount      = $4,
             tax_rate             = $5,
             line_total           = $6,
             is_rejected          = $7,
             rejection_reason     = $8,
             updated_at           = now()
           WHERE id = $1`,
          [
            it.item_id, confirmedQty, confirmedPrice,
            discount, taxRate, lineTotal,
            !!it.is_rejected, it.rejection_reason || null,
          ],
        );
      }

      const stats = await qr.query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE is_rejected = true)::int AS rejected
         FROM marketplace_order_items
         WHERE order_id = $1 AND is_enabled = true`,
        [orderId],
      );
      const allRejected = stats[0].total > 0 && stats[0].total === stats[0].rejected;

      const totals = await qr.query(
        `SELECT
            COALESCE(SUM(confirmed_qty * confirmed_unit_price), 0)::bigint AS subtotal,
            COALESCE(SUM(discount_amount), 0)::bigint AS discount_amount,
            COALESCE(SUM(line_total), 0)::bigint AS total_with_vat
         FROM marketplace_order_items
         WHERE order_id = $1 AND is_enabled = true AND is_rejected = false`,
        [orderId],
      );
      const subtotal       = Number(totals[0].subtotal) || 0;
      const discountAmount = Number(totals[0].discount_amount) || 0;
      const totalWithVat   = Number(totals[0].total_with_vat) || 0;
      const transport      = dto.transport_fee ?? 0;
      const extraDiscount  = dto.discount_amount ?? 0;
      const vatAmount      = totalWithVat - (subtotal - discountAmount);
      const totalAmount    = totalWithVat - extraDiscount + transport;
      const newStatus      = allRejected ? 'rejected' : 'confirmed';

      await qr.query(
        `UPDATE marketplace_orders SET
           status                    = $2,
           confirmed_at              = now(),
           shipping_type             = COALESCE($3, shipping_type),
           payment_terms             = COALESCE($4, payment_terms),
           confirmed_delivery_date   = COALESCE($5, confirmed_delivery_date),
           transport_fee             = $6,
           discount_amount           = $7,
           vat_amount                = $8,
           total_amount              = $9,
           distributor_notes         = COALESCE($10, distributor_notes),
           updated_at                = now()
         WHERE id = $1`,
        [
          orderId, newStatus,
          dto.shipping_type || null,
          dto.payment_terms || null,
          dto.confirmed_delivery_date || null,
          transport, extraDiscount, vatAmount, totalAmount,
          dto.distributor_notes || null,
        ],
      );

      await qr.query(
        `INSERT INTO marketplace_order_status_history
           (order_id, from_status, to_status, changed_by_type,
            changed_by_id, notes)
         VALUES ($1, $2, $3, 'distributor_user', $4, $5)`,
        [
          orderId, order.status, newStatus, distributorId,
          allRejected ? 'رد کامل سفارش' : 'تأیید سفارش',
        ],
      );

      await qr.commitTransaction();
    } catch (e) {
      await qr.rollbackTransaction();
      throw e;
    } finally {
      await qr.release();
    }

    return this.findOne(orderId, distributorId);
  }

  async reject(orderId: string, distributorId: string, reason: string) {
    const order = await this.assertOwnership(orderId, distributorId);
    if (!['submitted', 'under_review'].includes(order.status)) {
      throw new BadRequestException(
        `سفارش در وضعیت ${order.status} قابل رد نیست`,
      );
    }
    if (!reason || !reason.trim()) {
      throw new BadRequestException('دلیل رد الزامی است');
    }

    await this.dataSource.query(
      `UPDATE marketplace_orders SET
         status = 'rejected',
         confirmed_at = now(),
         distributor_notes = $2,
         updated_at = now()
       WHERE id = $1`,
      [orderId, reason],
    );
    await this.dataSource.query(
      `INSERT INTO marketplace_order_status_history
         (order_id, from_status, to_status, changed_by_type,
          changed_by_id, notes)
       VALUES ($1, $2, 'rejected', 'distributor_user', $3, $4)`,
      [orderId, order.status, distributorId, reason],
    );

    return this.findOne(orderId, distributorId);
  }

  async ship(orderId: string, distributorId: string, dto?: ShipOrderDto) {
    const order = await this.assertOwnership(orderId, distributorId);
    if (order.status !== 'confirmed') {
      throw new BadRequestException(
        `فقط سفارش تأییدشده قابل ارسال است (وضعیت: ${order.status})`,
      );
    }

    await this.dataSource.query(
      `UPDATE marketplace_orders SET
         status = 'shipped', shipped_at = now(), updated_at = now()
       WHERE id = $1`,
      [orderId],
    );
    await this.dataSource.query(
      `INSERT INTO marketplace_order_status_history
         (order_id, from_status, to_status, changed_by_type,
          changed_by_id, notes)
       VALUES ($1, $2, 'shipped', 'distributor_user', $3, $4)`,
      [orderId, order.status, distributorId, dto?.tracking_note || null],
    );

    return this.findOne(orderId, distributorId);
  }

  private async assertOwnership(orderId: string, distributorId: string) {
    const rows = await this.dataSource.query(
      `SELECT * FROM marketplace_orders
       WHERE id = $1 AND distributor_id = $2 AND is_enabled = true`,
      [orderId, distributorId],
    );
    if (!rows.length) {
      throw new ForbiddenException('این سفارش به شما تعلق ندارد');
    }
    return rows[0];
  }
}