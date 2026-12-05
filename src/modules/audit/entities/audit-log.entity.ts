import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';

@Entity('audit_logs')
@Index(['table_name', 'record_id'])
@Index(['changed_at'])
@Index(['changed_by'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'table_name' })
  table_name: string;

  @Column({ name: 'record_id' })
  record_id: string;

  @Column({ type: 'text' })
  action: string; // 'INSERT', 'UPDATE', 'DELETE', 'DISABLE', 'ENABLE'

  @Column({ type: 'jsonb', nullable: true })
  old_data: any;

  @Column({ type: 'jsonb', nullable: true })
  new_data: any;

  @Column({ name: 'changed_by', nullable: true })
  changed_by: string;

  @CreateDateColumn({ name: 'changed_at' })
  changed_at: Date;

  @Column({ name: 'ip_address', type: 'inet', nullable: true })
  ip_address: string;

  @Column({ name: 'user_agent', nullable: true })
  user_agent: string;

  @ManyToOne('User')
  @JoinColumn({ name: 'changed_by' })
  user: any;
}