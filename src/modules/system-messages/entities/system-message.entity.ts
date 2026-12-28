// src/modules/system-messages/entities/system-message.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type SystemMessageSeverity = 'info' | 'warning' | 'danger' | 'success';
export type SystemMessageStatus = 'active' | 'dismissed' | 'resolved' | 'expired';
export type SystemMessageSource = 'system' | 'user' | 'trigger' | 'manual';

export interface SystemMessageAction {
  label: string;
  type: 'navigate' | 'dismiss' | 'resolve' | 'external';
  route?: string;
  url?: string;
  icon?: string;
  is_primary?: boolean;
}

@Entity('system_messages')
@Index('idx_system_messages_company_active', ['company_id', 'priority', 'created_at'], {
  where: `status = 'active' AND is_enabled = true`,
})
export class SystemMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  company_id: string;

  @Column('text')
  message_key: string;

  @Column('text')
  title: string;

  @Column('text')
  body: string;

  @Column('text', { default: 'info' })
  severity: SystemMessageSeverity;

  @Column('text', { nullable: true })
  icon: string | null;

  @Column('text', { nullable: true })
  category: string | null;

  @Column('jsonb', { default: () => "'[]'::jsonb" })
  actions: SystemMessageAction[];

  @Column('jsonb', { default: () => "'{}'::jsonb" })
  metadata: Record<string, any>;

  @Column('text', { default: 'active' })
  status: SystemMessageStatus;

  @Column('smallint', { default: 5 })
  priority: number;

  @Column('timestamp', { nullable: true })
  dismissed_at: Date | null;

  @Column('uuid', { nullable: true })
  dismissed_by: string | null;

  @Column('timestamp', { nullable: true })
  resolved_at: Date | null;

  @Column('uuid', { nullable: true })
  resolved_by: string | null;

  @Column('timestamp', { nullable: true })
  expires_at: Date | null;

  @Column('text', { default: 'system' })
  source: SystemMessageSource;

  @Column('text', { nullable: true })
  related_entity_type: string | null;

  @Column('uuid', { nullable: true })
  related_entity_id: string | null;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @Column('uuid', { nullable: true })
  created_by: string | null;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @Column('uuid', { nullable: true })
  updated_by: string | null;

  @Column('boolean', { default: true })
  is_enabled: boolean;
}