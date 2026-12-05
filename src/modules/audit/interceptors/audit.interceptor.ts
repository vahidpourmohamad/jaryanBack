import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { AuditLogsService } from '../services/audit-logs.service';
import { AUDIT_KEY, SKIP_AUDIT_KEY } from '../decorators/audit.decorator';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    private auditLogsService: AuditLogsService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const skipAudit = this.reflector.getAllAndOverride<boolean>(SKIP_AUDIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (skipAudit) {
      return next.handle();
    }

    const auditOptions = this.reflector.getAllAndOverride(AUDIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!auditOptions) {
      return next.handle();
    }

    const { method, url, body, ip } = request;
    const userAgent = request.headers['user-agent'];

    return next.handle().pipe(
      tap({
        next: (response) => {
          this.auditLogsService.create({
            table_name: this.extractTableName(url),
            record_id: response?.id || body?.id,
            action: auditOptions.action,
            old_data: auditOptions.logOldData ? body : null,
            new_data: auditOptions.logNewData ? this.sanitizeData(response, auditOptions.sensitiveFields) : null,
            changed_by: user?.id,
            ip_address: ip,
            user_agent: userAgent,
          }).catch(err => console.error('Failed to create audit log:', err));
        },
      }),
    );
  }

  private extractTableName(url: string): string {
    const parts = url.split('/');
    return parts[parts.length - 1] || 'unknown';
  }

  private sanitizeData(data: any, sensitiveFields: string[] = []): any {
    if (!data) return null;
    const sanitized = { ...data };
    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    }
    return sanitized;
  }
}