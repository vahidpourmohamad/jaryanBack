// src/modules/sequence/entities/sequence-registry.entity.ts
import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('sequence_registry')
export class SequenceRegistry {
  @PrimaryColumn({ name: 'sequence_name', type: 'text' })
  sequenceName: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'start_value', type: 'bigint', default: 1000 })
  startValue: number;

  @Column({ name: 'current_value', type: 'bigint', default: 1000 })
  currentValue: number;

  @Column({ name: 'reset_type', type: 'text', default: 'never' })
  resetType: string; // 'never', 'daily', 'monthly', 'yearly'

  @Column({ name: 'last_reset_date', type: 'date', nullable: true })
  lastResetDate: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}