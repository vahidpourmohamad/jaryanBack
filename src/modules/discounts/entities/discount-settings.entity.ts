// src/modules/discounts/entities/discount-settings.entity.ts
import {
  Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import { decimalTransformer } from 'src/common/transformers/value-transformers';

@Entity('discount_settings')
export class DiscountSettings {
  @PrimaryColumn({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'discounts_enabled', default: true })
  discounts_enabled: boolean;

  @Column({ name: 'emergency_pause_until', type: 'timestamptz', nullable: true })
  emergency_pause_until: Date | null;

  @Column({ name: 'timezone', type: 'text', default: 'Asia/Tehran' })
  timezone: string;

  @Column({
    name: 'default_budget_percent', type: 'numeric',
    precision: 5, scale: 2, default: 3,
    transformer: decimalTransformer,
  })
  default_budget_percent: number;

  @Column({ name: 'min_visible_discounted_products', type: 'int', default: 10 })
  min_visible_discounted_products: number;

  @Column({ name: 'rolling_cooldown_days', type: 'int', default: 7 })
  rolling_cooldown_days: number;

  @Column({ name: 'rolling_rotation_days', type: 'int', default: 3 })
  rolling_rotation_days: number;

  @Column({ name: 'rolling_campaign_id', nullable: true })
  rolling_campaign_id: string | null;

  @Column({ name: 'manual_campaign_id', nullable: true })
  manual_campaign_id: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string | null;
}