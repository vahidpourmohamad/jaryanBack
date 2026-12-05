import { EventSubscriber, EntitySubscriberInterface, InsertEvent, UpdateEvent, RemoveEvent } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { AuditLogsService } from '../services/audit-logs.service';

@Injectable()
@EventSubscriber()
export class AuditSubscriber implements EntitySubscriberInterface {
  constructor(private auditLogsService: AuditLogsService) {}

  private excludedTables = ['audit_logs', 'migrations', 'sessions'];

  afterInsert(event: InsertEvent<any>) {
    if (this.shouldSkip(event.metadata.tableName)) return;
    
    this.auditLogsService.create({
      table_name: event.metadata.tableName,
      record_id: event.entity.id,
      action: 'INSERT',
      old_data: null,
      new_data: this.sanitizeEntity(event.entity),
      changed_by: event.entity.created_by,
      ip_address: this.getIpAddress(),
      user_agent: this.getUserAgent(),
    }).catch(err => console.error('Audit insert failed:', err));
  }

  afterUpdate(event: UpdateEvent<any>) {
    if (this.shouldSkip(event.metadata.tableName)) return;

    const oldData = event.databaseEntity;
    const newData = event.entity;

    // Check if is_enabled changed (soft delete/restore)
    let action = 'UPDATE';
    if (oldData?.is_enabled !== undefined && newData?.is_enabled !== undefined) {
      if (oldData.is_enabled && !newData.is_enabled) {
        action = 'DISABLE';
      } else if (!oldData.is_enabled && newData.is_enabled) {
        action = 'ENABLE';
      }
    }

    this.auditLogsService.create({
      table_name: event.metadata.tableName,
      record_id: event.entity.id,
      action: action,
      old_data: this.sanitizeEntity(oldData),
      new_data: this.sanitizeEntity(newData),
      changed_by: event.entity.updated_by,
      ip_address: this.getIpAddress(),
      user_agent: this.getUserAgent(),
    }).catch(err => console.error('Audit update failed:', err));
  }

  afterRemove(event: RemoveEvent<any>) {
    if (this.shouldSkip(event.metadata.tableName)) return;

    this.auditLogsService.create({
      table_name: event.metadata.tableName,
      record_id: event.entity.id,
      action: 'DELETE',
      old_data: this.sanitizeEntity(event.entity),
      new_data: null,
      changed_by: null,
      ip_address: this.getIpAddress(),
      user_agent: this.getUserAgent(),
    }).catch(err => console.error('Audit delete failed:', err));
  }

  private shouldSkip(tableName: string): boolean {
    return this.excludedTables.includes(tableName);
  }

  private sanitizeEntity(entity: any): any {
    if (!entity) return null;
    const sanitized = { ...entity };
    const sensitiveFields = ['password_hash', 'token', 'refresh_token'];
    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    }
    return sanitized;
  }

  private getIpAddress(): string {
    // This would need to be passed from request context
    // For now, return null
    return null;
  }

  private getUserAgent(): string {
    // This would need to be passed from request context
    // For now, return null
    return null;
  }
}