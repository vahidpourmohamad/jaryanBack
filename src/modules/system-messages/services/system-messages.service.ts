// src/modules/system-messages/services/system-messages.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager, SelectQueryBuilder, IsNull } from 'typeorm';

import {
  SystemMessage,
  SystemMessageSeverity,
  SystemMessageSource,
} from '../entities/system-message.entity';
import { SystemMessageFiltersDto } from '../dto/system-message-filters.dto';
import { SystemMessageResponseDto } from '../dto/system-message-response.dto';


@Injectable()
export class SystemMessagesService {
  private readonly logger = new Logger(SystemMessagesService.name);

  constructor(
    @InjectRepository(SystemMessage)
    private readonly repo: Repository<SystemMessage>,
    private readonly dataSource: DataSource,
  ) {}

  // ===========================================================================
  // HELPERS
  // ===========================================================================
  private async setUserContext(manager: EntityManager, userId?: string) {
    if (userId) {
      await manager.query(
        `SELECT set_config('app.current_user_id', $1, true)`,
        [userId],
      );
    }
  }

  private normalizeOut(entity: SystemMessage): SystemMessageResponseDto {
    // اطمینان از اینکه actions/metadata همیشه آرایه/آبجکت هستند
    entity.actions = Array.isArray(entity.actions) ? entity.actions : [];
    entity.metadata =
      entity.metadata && typeof entity.metadata === 'object'
        ? entity.metadata
        : {};
    return SystemMessageResponseDto.fromEntity(entity);
  }

  // ===========================================================================
  // FIND ALL — برای UI (پنل پیام‌ها)
  // ===========================================================================
  async findAll(companyId: string, filters: SystemMessageFiltersDto): Promise<{
    items: SystemMessageResponseDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    unread_count: number;
  }> {
    const qb = this.repo.createQueryBuilder('m')
      .where('m.company_id = :cid', { cid: companyId })
      .andWhere('m.is_enabled = true');

    this.applyFilters(qb, filters);
    this.applySort(qb, filters);

    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(200, Math.max(1, filters.limit ?? 50));
    qb.skip((page - 1) * limit).take(limit);

    const [rows, total] = await qb.getManyAndCount();

    // شمارش کل unread (مستقل از فیلترها) برای badge
    const unread = await this.countActive(companyId);

    return {
      items: rows.map((r) => this.normalizeOut(r)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      unread_count: unread,
    };
  }

  // ===========================================================================
  // COUNT ACTIVE — badge
  // ===========================================================================
  async countActive(companyId: string): Promise<number> {
    return this.repo
      .createQueryBuilder('m')
      .where('m.company_id = :cid', { cid: companyId })
      .andWhere('m.is_enabled = true')
      .andWhere('m.status = :st', { st: 'active' })
      .andWhere('(m.expires_at IS NULL OR m.expires_at > now())')
      .getCount();
  }

  // ===========================================================================
  // COUNT BY SEVERITY — برای آمار خلاصه
  // ===========================================================================
  async countBySeverity(companyId: string): Promise<{
    info: number;
    warning: number;
    danger: number;
    success: number;
    total: number;
  }> {
    const raw = await this.repo
      .createQueryBuilder('m')
      .select('m.severity', 'severity')
      .addSelect('COUNT(*)', 'cnt')
      .where('m.company_id = :cid', { cid: companyId })
      .andWhere('m.is_enabled = true')
      .andWhere('m.status = :st', { st: 'active' })
      .andWhere('(m.expires_at IS NULL OR m.expires_at > now())')
      .groupBy('m.severity')
      .getRawMany<{ severity: string; cnt: string }>();

    const result = { info: 0, warning: 0, danger: 0, success: 0, total: 0 };
    for (const r of raw) {
      const c = Number(r.cnt);
      if (r.severity === 'info') result.info = c;
      else if (r.severity === 'warning') result.warning = c;
      else if (r.severity === 'danger') result.danger = c;
      else if (r.severity === 'success') result.success = c;
      result.total += c;
    }
    return result;
  }

  // ===========================================================================
  // FIND ONE
  // ===========================================================================
  async findOne(companyId: string, id: string): Promise<SystemMessageResponseDto> {
    const m = await this.repo.findOne({
      where: { id, company_id: companyId, is_enabled: true },
    });
    if (!m) throw new NotFoundException('پیام یافت نشد');
    return this.normalizeOut(m);
  }

  // ===========================================================================
  // DISMISS — کاربر روی × زد (خوانده شد)
  // ===========================================================================
  async dismiss(
    companyId: string,
    id: string,
    userId: string,
  ): Promise<SystemMessageResponseDto> {
    const m = await this.repo.findOne({
      where: { id, company_id: companyId, is_enabled: true },
    });
    if (!m) throw new NotFoundException('پیام یافت نشد');
    if (m.status === 'dismissed') {
      throw new BadRequestException('این پیام قبلاً خوانده شده است');
    }
    if (m.status === 'resolved') {
      throw new BadRequestException('این پیام قبلاً حل شده است');
    }

    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(SystemMessage, id, {
        status: 'dismissed',
        dismissed_at: new Date(),
        dismissed_by: userId,
        updated_at: new Date(),
        updated_by: userId,
      });
    });

    this.logger.log(`Message dismissed: id=${id}, company=${companyId}, by=${userId}`);
    return this.findOne(companyId, id);
  }

  // ===========================================================================
  // DISMISS ALL — خواندن همه
  // ===========================================================================
  async dismissAll(
    companyId: string,
    userId: string,
  ): Promise<{ success_count: number }> {
    const result = await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      const r = await manager
        .createQueryBuilder()
        .update(SystemMessage)
        .set({
          status: 'dismissed',
          dismissed_at: new Date(),
          dismissed_by: userId,
          updated_at: new Date(),
          updated_by: userId,
        })
        .where('company_id = :cid', { cid: companyId })
        .andWhere('is_enabled = true')
        .andWhere('status = :st', { st: 'active' })
        .execute();
      return r.affected ?? 0;
    });

    this.logger.log(`Dismiss all: company=${companyId}, by=${userId}, count=${result}`);
    return { success_count: result };
  }


  /**
   * حل مسئله — سیستمی. وقتی موجودی زیاد شد، خطا رفع شد و ...
   */
  async resolveByKey(
    companyId: string,
    messageKey: string,
    actorId?: string,
  ): Promise<boolean> {
    const r = await this.dataSource.transaction(async (manager) => {
      if (actorId) await this.setUserContext(manager, actorId);
      return manager
        .createQueryBuilder()
        .update(SystemMessage)
        .set({
          status: 'resolved',
          resolved_at: new Date(),
          resolved_by: actorId ?? null,
          updated_at: new Date(),
          updated_by: actorId ?? null,
        })
        .where('company_id = :cid', { cid: companyId })
        .andWhere('message_key = :k', { k: messageKey })
        .andWhere('status = :st', { st: 'active' })
        .andWhere('is_enabled = true')
        .execute();
    });
    return (r.affected ?? 0) > 0;
  }

  /**
   * پاکسازی منقضی‌ها — cron روزانه.
   */
  async purgeExpired(): Promise<number> {
    const r = await this.repo
      .createQueryBuilder()
      .update(SystemMessage)
      .set({ status: 'expired', updated_at: new Date() })
      .where('status = :st', { st: 'active' })
      .andWhere('expires_at IS NOT NULL')
      .andWhere('expires_at < now()')
      .execute();
    const count = r.affected ?? 0;
    if (count > 0) this.logger.log(`Purged ${count} expired messages`);
    return count;
  }

  // ===========================================================================
  // HELPERS — فیلتر و مرتب‌سازی
  // ===========================================================================
  private applyFilters(
    qb: SelectQueryBuilder<SystemMessage>,
    f: SystemMessageFiltersDto,
  ) {
    if (f.search?.trim()) {
      const term = `%${f.search.trim()}%`;
      qb.andWhere('(m.title ILIKE :term OR m.body ILIKE :term)', { term });
    }
    if (f.severity) qb.andWhere('m.severity = :sev', { sev: f.severity });
    if (f.category) qb.andWhere('m.category = :cat', { cat: f.category });

    // unread_only اولویت دارد
    if (f.unread_only === true) {
      qb.andWhere('m.status = :st', { st: 'active' });
      qb.andWhere('(m.expires_at IS NULL OR m.expires_at > now())');
    } else if (f.status) {
      qb.andWhere('m.status = :st', { st: f.status });
    } else {
      qb.andWhere('m.status = :st', { st: 'active' });
    }

    if (f.min_priority !== undefined) {
      qb.andWhere('m.priority >= :mp', { mp: f.min_priority });
    }
    if (f.max_priority !== undefined) {
      qb.andWhere('m.priority <= :xp', { xp: f.max_priority });
    }
    if (f.related_entity_type) {
      qb.andWhere('m.related_entity_type = :ret', { ret: f.related_entity_type });
    }
    if (f.related_entity_id) {
      qb.andWhere('m.related_entity_id = :rei', { rei: f.related_entity_id });
    }
  }

  private applySort(
    qb: SelectQueryBuilder<SystemMessage>,
    f: SystemMessageFiltersDto,
  ) {
    const order = f.sortOrder ?? 'ASC';
    switch (f.sortBy) {
      case 'created_at':
        qb.orderBy('m.created_at', order as 'ASC' | 'DESC');
        break;
      case 'severity':
        // danger → warning → info → success
        qb.addSelect(
          `CASE m.severity
            WHEN 'danger' THEN 1
            WHEN 'warning' THEN 2
            WHEN 'info' THEN 3
            WHEN 'success' THEN 4
            ELSE 5
          END`,
          'severity_rank',
        );
        qb.orderBy('severity_rank', 'ASC');
        break;
      case 'priority':
      default:
        // priority=1 بالاترین (اول)
        qb.orderBy('m.priority', order as 'ASC' | 'DESC')
          .addOrderBy('m.created_at', 'DESC');
        break;
    }
    // tie-breaker پایدار
    qb.addOrderBy('m.id', 'ASC');
  }
}