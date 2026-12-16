// src/modules/discounts/entities/discount-rotation-log.entity.ts
import {
  Entity, Column, PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { decimalTransformer } from 'src/common/transformers/value-transformers';
import { DiscountCampaign } from './discount-campaign.entity';
import { RotationAction } from './discount.enums';

@Entity('discount_rotation_log')
export class DiscountRotationLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'campaign_id' })
  campaign_id: string;

  @Column({ name: 'product_id' })
  product_id: string;

  @Column({ name: 'action', type: 'varchar', length: 20 })
  action: RotationAction;

  @Column({
    name: 'discount_percent', type: 'numeric',
    precision: 5, scale: 2, nullable: true,
    transformer: decimalTransformer,
  })
  discount_percent: number | null;

  @CreateDateColumn({ name: 'action_at', type: 'timestamptz' })
  action_at: Date;

  @Column({ name: 'expires_after', type: 'timestamptz', nullable: true })
  expires_after: Date | null;

  // ─── Relations ────────────────────────────────────────────────
  @ManyToOne(() => DiscountCampaign, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaign_id' })
  campaign: DiscountCampaign;
}