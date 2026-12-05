import { SetMetadata } from '@nestjs/common';

export const AUDIT_KEY = 'audit';
export const SKIP_AUDIT_KEY = 'skipAudit';

export interface AuditOptions {
  action: string;
  description?: string;
  logOldData?: boolean;
  logNewData?: boolean;
  sensitiveFields?: string[];
}

export const Audit = (options: AuditOptions) => SetMetadata(AUDIT_KEY, options);

export const SkipAudit = () => SetMetadata(SKIP_AUDIT_KEY, true);