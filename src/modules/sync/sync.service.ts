// ═══════════════════════════════════════════════════════════════════════════
// FILE: src/modules/sync/sync.service.ts
// ═══════════════════════════════════════════════════════════════════════════
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { SyncPushDto, SyncPushRecordDto } from './dto/sync-push.dto';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);
  constructor(private readonly dataSource: DataSource) {}

  async bootstrap(companyId: string) {
    const rows = await this.dataSource.query(
      `SELECT public.get_sync_bootstrap($1) AS result`, [companyId],
    );
    const delta = rows[0]?.result;
    if (!delta) throw new BadRequestException('خطا در bootstrap');
    return { success: true, server_time: new Date().toISOString(), delta };
  }

  async pull(companyId: string, since: string | null) {
    let sinceTs: Date | null = null;
    if (since) {
      const parsed = new Date(since);
      if (isNaN(parsed.getTime())) {
        throw new BadRequestException('پارامتر since نامعتبر');
      }
      sinceTs = parsed;
    }
    const rows = await this.dataSource.query(
      `SELECT public.get_sync_delta($1, $2, false) AS result`,
      [companyId, sinceTs],
    );
    const delta = rows[0]?.result;
    if (!delta) throw new BadRequestException('خطا در pull');
    return {
      success: true,
      server_time: delta.server_time ?? new Date().toISOString(),
      last_pull_at: new Date().toISOString(),
      delta,
    };
  }

  async push(companyId: string, userId: string, dto: SyncPushDto) {
    const results: any[] = [];
    for (const record of dto.records) {
      try {
        const result = await this.processRecord(companyId, userId, record);
        results.push({
          entity_id: record.entity_id,
          success: result?.success ?? false,
          code: result?.code,
          message: result?.message,
          retryable: result?.retryable ?? false,
          server_invoice_id: result?.server_invoice_id,
          server_invoice_number: result?.server_invoice_number,
          journal_entry_id: result?.journal_entry_id,
          journal_entry_number: result?.journal_entry_number,
          payment_journal_entry_id: result?.payment_journal_entry_id,
          invoice_status: result?.invoice_status,
          warehouse_status: result?.warehouse_status,
          already_recorded: result?.already_recorded,
          warnings: result?.warnings ?? [],
          totals: result?.totals,
        });
      } catch (e: any) {
        this.logger.error(`Push failed ${record.entity_id}: ${e.message}`);
        results.push({
          entity_id: record.entity_id,
          success: false,
          code: 'INTERNAL_ERROR',
          message: e.message || 'خطای نامشخص',
          retryable: true,
        });
      }
    }
    const ok = results.filter(r => r.success).length;
    return {
      success: true, results,
      summary: { total: results.length, succeeded: ok, failed: results.length - ok },
      sync_time: new Date().toISOString(),
    };
  }

  private async processRecord(
    companyId: string, userId: string, record: SyncPushRecordDto,
  ): Promise<any> {
    if (record.operation === 'post_invoice') {
      const rows = await this.dataSource.query(
        `SELECT public.record_pos_sale($1, $2, $3::jsonb) AS result`,
        [companyId, userId, JSON.stringify(record.payload)],
      );
      return rows[0]?.result;
    }
    return { success: false, code: 'UNKNOWN_OPERATION', message: `عملیات ناشناخته` };
  }
}