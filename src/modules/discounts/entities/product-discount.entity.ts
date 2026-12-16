// src/modules/discounts/entities/product-discount.entity.ts
import {
  Entity, Column, PrimaryGeneratedColumn,
  CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import {
  bigintTransformer, decimalTransformer,
} from 'src/common/transformers/value-transformers';
import { DiscountCampaign } from './discount-campaign.entity';

@Entity('product_discounts')
export class ProductDiscount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'campaign_id' })
  campaign_id: string;

  @Column({ name: 'product_id' })
  product_id: string;

  @Column({
    name: 'discount_percent', type: 'numeric',
    precision: 5, scale: 2,
    transformer: decimalTransformer,
  })
  discount_percent: number;

  @Column({
    name: 'allocated_budget', type: 'bigint', default: 0,
    transformer: bigintTransformer,
  })
  allocated_budget: number;

  @Column({
    name: 'score', type: 'numeric',
    precision: 10, scale: 4, default: 0,
    transformer: decimalTransformer,
  })
  score: number;

  @Column({
    name: 'score_breakdown', type: 'jsonb',
    default: () => "'{}'::jsonb",
  })
  score_breakdown: Record<string, any>;

  @Column({
    name: 'reasons', type: 'jsonb',
    default: () => "'[]'::jsonb",
  })
  reasons: string[];

  @Column({ name: 'is_manual', default: false })
  is_manual: boolean;

  @Column({
    name: 'margin_floor', type: 'numeric',
    precision: 5, scale: 2, nullable: true,
    transformer: decimalTransformer,
  })
  margin_floor: number | null;

  @Column({ name: 'starts_on', type: 'date', nullable: true })
  starts_on: string | null;

  @Column({ name: 'ends_on', type: 'date', nullable: true })
  ends_on: string | null;

  @Column({ name: 'note', type: 'text', nullable: true })
  note: string | null;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'is_enabled', default: true })
  is_enabled: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @Column({ name: 'created_by', nullable: true })
  created_by: string | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string | null;

  // ─── Relations ────────────────────────────────────────────────
  @ManyToOne(() => DiscountCampaign, (c) => c.product_discounts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaign_id' })
  campaign: DiscountCampaign;
}