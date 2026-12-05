// src/modules/inventory/services/stocktake-v2.service.ts
//
// سرویس انبارگردانی — نسخه v2

import {
    Injectable, BadRequestException, NotFoundException, Logger,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
    CreateStocktakeSessionDto,
} from '../dto/stocktake-v2/create-stocktake-session.dto';
import { UpdateStocktakeItemDto } from '../dto/stocktake-v2/update-item.dto';
import { BulkUpdateStocktakeDto } from '../dto/stocktake-v2/bulk-update.dto';
import { ReviewStocktakeDto } from '../dto/stocktake-v2/review-item.dto';
import { ApplyStocktakeDto } from '../dto/stocktake-v2/apply-stocktake.dto';

@Injectable()
export class StocktakeV2Service {
    private readonly logger = new Logger(StocktakeV2Service.name);

    constructor(private readonly dataSource: DataSource) {}

    // ============================================================
    // 1. ایجاد جلسه
    // ============================================================
    async createSession(
        companyId: string,
        userId: string,
        dto: CreateStocktakeSessionDto,
    ) {
        const rawResult = await this.dataSource.query(
            `SELECT public.create_stocktake_session_v2(
                $1::uuid, $2::uuid, $3::uuid,
                $4::text, $5::text, $6::text,
                $7::jsonb, $8::numeric, $9::bigint, $10::text
            ) AS result`,
            [
                companyId,
                userId,
                dto.warehouse_id,
                dto.session_type ?? 'full',
                dto.mode ?? 'simple',
                dto.counting_method ?? 'guided_count',
                dto.scope_filter ? JSON.stringify(dto.scope_filter) : null,
                dto.auto_reason_threshold_pct ?? 5.00,
                dto.auto_reason_threshold_value ?? 500000,
                dto.notes ?? null,
            ],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(
                result?.message || 'خطا در ایجاد جلسه',
            );
        }
        return result;
    }

    // ============================================================
    // 2. لیست جلسات
    // ============================================================
    async listSessions(
        companyId: string,
        warehouseId?: string,
        status?: string,
        page: number = 1,
        pageSize: number = 20,
    ) {
        const rawResult = await this.dataSource.query(
            `SELECT public.list_stocktake_sessions_v2(
                $1::uuid, $2::uuid, $3::text, $4::int, $5::int
            ) AS result`,
            [companyId, warehouseId ?? null, status ?? null, page, pageSize],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(result?.message || 'خطا در دریافت لیست');
        }
        return result;
    }

    // ============================================================
    // 3. دریافت جلسه کامل
    // ============================================================
    async getSession(sessionId: string, companyId: string) {
        const rawResult = await this.dataSource.query(
            `SELECT public.get_stocktake_session_v2($1::uuid, $2::uuid) AS result`,
            [sessionId, companyId],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new NotFoundException(result?.message || 'جلسه یافت نشد');
        }
        return result;
    }

    // ============================================================
    // 4. شروع شمارش
    // ============================================================
    async startCounting(sessionId: string, userId: string) {
        const rawResult = await this.dataSource.query(
            `SELECT public.start_stocktake_counting_v2($1::uuid, $2::uuid) AS result`,
            [sessionId, userId],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(result?.message || 'خطا در شروع شمارش');
        }
        return result;
    }

    // ============================================================
    // 5. به‌روزرسانی یک قلم
    // ============================================================
    async updateItem(
        sessionId: string,
        dto: UpdateStocktakeItemDto,
        userId: string,
    ) {
        const rawResult = await this.dataSource.query(
            `SELECT public.update_stocktake_item_v2(
                $1::uuid, $2::uuid, $3::numeric,
                $4::text, $5::text, $6::boolean, $7::boolean, $8::uuid
            ) AS result`,
            [
                sessionId,
                dto.item_id,
                dto.counted_quantity ?? null,
                dto.reason_code ?? null,
                dto.reason_notes ?? null,
                dto.is_skipped ?? false,
                dto.is_not_found ?? false,
                userId,
            ],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(result?.message || 'خطا در ثبت شمارش');
        }
        return result;
    }

    // ============================================================
    // 6. Bulk Update (Excel Import)
    // ============================================================
    async bulkUpdateItems(
        sessionId: string,
        dto: BulkUpdateStocktakeDto,
        userId: string,
    ) {
        const rawResult = await this.dataSource.query(
            `SELECT public.bulk_update_stocktake_items_v2(
                $1::uuid, $2::jsonb, $3::uuid
            ) AS result`,
            [sessionId, JSON.stringify(dto.items), userId],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(result?.message || 'خطا در به‌روزرسانی گروهی');
        }
        return result;
    }

    // ============================================================
    // 7. پایان شمارش → Review
    // ============================================================
    async finalizeCounting(sessionId: string, userId: string) {
        const rawResult = await this.dataSource.query(
            `SELECT public.finalize_stocktake_counting_v2($1::uuid, $2::uuid) AS result`,
            [sessionId, userId],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(result?.message || 'خطا در پایان شمارش');
        }
        return result;
    }

    // ============================================================
    // 8. بازبینی و تعیین Reason
    // ============================================================
    async reviewItems(
        sessionId: string,
        dto: ReviewStocktakeDto,
        userId: string,
    ) {
        const rawResult = await this.dataSource.query(
            `SELECT public.review_stocktake_items_v2(
                $1::uuid, $2::jsonb, $3::uuid
            ) AS result`,
            [sessionId, JSON.stringify(dto.items), userId],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(result?.message || 'خطا در بازبینی');
        }
        return result;
    }

    // ============================================================
    // 9. تأیید جلسه
    // ============================================================
    async approveSession(sessionId: string, userId: string) {
        const rawResult = await this.dataSource.query(
            `SELECT public.approve_stocktake_v2($1::uuid, $2::uuid) AS result`,
            [sessionId, userId],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(result?.message || 'خطا در تأیید');
        }
        return result;
    }

    // ============================================================
    // 10. اعمال نهایی
    // ============================================================
    async applySession(
        sessionId: string,
        userId: string,
        dto: ApplyStocktakeDto,
    ) {
        const rawResult = await this.dataSource.query(
            `SELECT public.apply_stocktake_session_v2($1::uuid, $2::uuid, $3::date) AS result`,
            [sessionId, userId, dto.apply_date ?? null],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(result?.message || 'خطا در اعمال');
        }
        return result;
    }

    // ============================================================
    // 11. لغو جلسه
    // ============================================================
    async cancelSession(sessionId: string, userId: string, reason?: string) {
        const rawResult = await this.dataSource.query(
            `SELECT public.cancel_stocktake_session_v2($1::uuid, $2::uuid, $3::text) AS result`,
            [sessionId, userId, reason ?? null],
        );

        const result = rawResult[0]?.result;
        if (!result || result.success === false) {
            throw new BadRequestException(result?.message || 'خطا در لغو');
        }
        return result;
    }

    // ============================================================
    // 12. Reason Codes
    // ============================================================
    async getReasonCodes(companyId: string) {
        const result = await this.dataSource.query(
            `SELECT code, name, description, requires_notes, sort_order
             FROM public.stocktake_reason_codes
             WHERE (company_id = $1 OR company_id IS NULL)
               AND is_active = true
             ORDER BY sort_order`,
            [companyId],
        );
        return result;
    }
}