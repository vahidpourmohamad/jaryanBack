import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';
import { AuditFiltersDto } from '../dto/audit-filters.dto';
import { AuditStatisticsDto } from '../dto/audit-statistics.dto';
import { CreateAuditLogDto } from '../dto/create-audit-log.dto';

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async create(createDto: CreateAuditLogDto): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create(createDto);
    return this.auditLogRepository.save(auditLog);
  }

  async findAll(filters: AuditFiltersDto): Promise<[AuditLog[], number]> {
    const query = this.auditLogRepository
      .createQueryBuilder('al')
      .leftJoinAndSelect('al.user', 'user');

    if (filters.table_name) {
      query.andWhere('al.table_name = :tableName', { tableName: filters.table_name });
    }

    if (filters.record_id) {
      query.andWhere('al.record_id = :recordId', { recordId: filters.record_id });
    }

    if (filters.action) {
      query.andWhere('al.action = :action', { action: filters.action });
    }

    if (filters.changed_by) {
      query.andWhere('al.changed_by = :changedBy', { changedBy: filters.changed_by });
    }

    if (filters.tables && filters.tables.length > 0) {
      query.andWhere('al.table_name IN (:...tables)', { tables: filters.tables });
    }

    if (filters.startDate) {
      query.andWhere('al.changed_at >= :startDate', { startDate: filters.startDate });
    }

    if (filters.endDate) {
      query.andWhere('al.changed_at <= :endDate', { endDate: filters.endDate });
    }

    query
      .orderBy('al.changed_at', 'DESC')
      .skip((filters.page - 1) * filters.limit)
      .take(filters.limit);

    return query.getManyAndCount();
  }

  async findOne(id: string): Promise<AuditLog> {
    const auditLog = await this.auditLogRepository
      .createQueryBuilder('al')
      .where('al.id = :id', { id })
      .leftJoinAndSelect('al.user', 'user')
      .getOne();

    if (!auditLog) {
      throw new NotFoundException('Audit log not found');
    }

    return auditLog;
  }

  async findByRecord(tableName: string, recordId: string): Promise<AuditLog[]> {
    return this.auditLogRepository
      .createQueryBuilder('al')
      .where('al.table_name = :tableName', { tableName })
      .andWhere('al.record_id = :recordId', { recordId })
      .orderBy('al.changed_at', 'DESC')
      .getMany();
  }

  async findByUser(userId: string, limit: number = 100): Promise<AuditLog[]> {
    return this.auditLogRepository
      .createQueryBuilder('al')
      .where('al.changed_by = :userId', { userId })
      .orderBy('al.changed_at', 'DESC')
      .limit(limit)
      .getMany();
  }

  async getStatistics(filters: AuditStatisticsDto): Promise<any> {
    const query = this.auditLogRepository
      .createQueryBuilder('al')
      .select('al.action', 'action')
      .addSelect('al.table_name', 'table_name')
      .addSelect('COUNT(*)', 'count')
      .addSelect('DATE(al.changed_at)', 'date')
      .groupBy('al.action')
      .addGroupBy('al.table_name')
      .addGroupBy('DATE(al.changed_at)');

    if (filters.startDate) {
      query.andWhere('al.changed_at >= :startDate', { startDate: filters.startDate });
    }

    if (filters.endDate) {
      query.andWhere('al.changed_at <= :endDate', { endDate: filters.endDate });
    }

    const results = await query.getRawMany();

    // Group by action
    const byAction = results.reduce((acc, curr) => {
      acc[curr.action] = (acc[curr.action] || 0) + parseInt(curr.count);
      return acc;
    }, {});

    // Group by table
    const byTable = results.reduce((acc, curr) => {
      acc[curr.table_name] = (acc[curr.table_name] || 0) + parseInt(curr.count);
      return acc;
    }, {});

    // Group by date
    const byDate = results.reduce((acc, curr) => {
      const date = curr.date;
      if (!acc[date]) {
        acc[date] = {};
      }
      acc[date][curr.action] = (acc[date][curr.action] || 0) + parseInt(curr.count);
      return acc;
    }, {});

    return {
      total: results.reduce((sum, r) => sum + parseInt(r.count), 0),
      by_action: byAction,
      by_table: byTable,
      by_date: byDate,
      details: results,
    };
  }

  async getActivityTimeline(days: number = 30): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const results = await this.auditLogRepository
      .createQueryBuilder('al')
      .select("DATE_TRUNC('day', al.changed_at)", 'day')
      .addSelect('COUNT(*)', 'count')
      .where('al.changed_at >= :startDate', { startDate })
      .groupBy("DATE_TRUNC('day', al.changed_at)")
      .orderBy('day', 'ASC')
      .getRawMany();

    return results;
  }

  async getRecentChanges(tableName: string, limit: number = 20): Promise<AuditLog[]> {
    return this.auditLogRepository
      .createQueryBuilder('al')
      .where('al.table_name = :tableName', { tableName })
      .orderBy('al.changed_at', 'DESC')
      .limit(limit)
      .getMany();
  }

  async getRecordHistory(tableName: string, recordId: string): Promise<{
    created: AuditLog | null;
    updates: AuditLog[];
    deleted: AuditLog | null;
    disabled: AuditLog | null;
    enabled: AuditLog | null;
  }> {
    const logs = await this.findByRecord(tableName, recordId);

    const created = logs.find(l => l.action === 'INSERT');
    const deleted = logs.find(l => l.action === 'DELETE');
    const disabled = logs.find(l => l.action === 'DISABLE');
    const enabled = logs.find(l => l.action === 'ENABLE');
    const updates = logs.filter(l => l.action === 'UPDATE');

    return {
      created: created || null,
      updates,
      deleted: deleted || null,
      disabled: disabled || null,
      enabled: enabled || null,
    };
  }

  async cleanupOldLogs(daysToKeep: number = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await this.auditLogRepository
      .createQueryBuilder()
      .delete()
      .where('changed_at < :cutoffDate', { cutoffDate })
      .execute();

    return result.affected || 0;
  }

  async exportLogs(filters: AuditFiltersDto): Promise<AuditLog[]> {
    const [logs] = await this.findAll({ ...filters, limit: 10000, page: 1 });
    return logs;
  }

  async getTableActivitySummary(tableName: string, days: number = 30): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const results = await this.auditLogRepository
      .createQueryBuilder('al')
      .select('al.action', 'action')
      .addSelect('COUNT(*)', 'count')
      .where('al.table_name = :tableName', { tableName })
      .andWhere('al.changed_at >= :startDate', { startDate })
      .groupBy('al.action')
      .getRawMany();

    const summary = {
      table_name: tableName,
      period_days: days,
      start_date: startDate,
      end_date: new Date(),
      total: 0,
      actions: {},
    };

    for (const result of results) {
      const count = parseInt(result.count);
      summary.actions[result.action] = count;
      summary.total += count;
    }

    return summary;
  }

  async getUserActivitySummary(userId: string, days: number = 30): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const results = await this.auditLogRepository
      .createQueryBuilder('al')
      .select('al.action', 'action')
      .addSelect('al.table_name', 'table_name')
      .addSelect('COUNT(*)', 'count')
      .where('al.changed_by = :userId', { userId })
      .andWhere('al.changed_at >= :startDate', { startDate })
      .groupBy('al.action')
      .addGroupBy('al.table_name')
      .getRawMany();

    return {
      user_id: userId,
      period_days: days,
      total: results.reduce((sum, r) => sum + parseInt(r.count), 0),
      activities: results,
    };
  }
}