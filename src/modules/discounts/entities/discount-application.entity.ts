// src/modules/discounts/entities/discount-application.entity.ts
import {
  Entity, Column, PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import {
  bigintTransformer, decimalTransformer,
} from 'src/common/transformers/value-transformers';
import { DiscountCampaign } from './discount-campaign.entity';
import { ProductDiscount } from './product-discount.entity';

@Entity('discount_applications')
export class DiscountApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'campaign_id' })
  campaign_id: string;

  @Column({ name: 'product_discount_id', nullable: true })
  product_discount_id: string | null;

  @Column({ name: 'invoice_id', nullable: true })
  invoice_id: string | null;

  @Column({ name: 'invoice_item_id', nullable: true })
  invoice_item_id: string | null;

  @Column({ name: 'product_id' })
  product_id: string;

  @Column({
    name: 'quantity', type: 'numeric',
    precision: 18, scale: 4,
    transformer: decimalTransformer,
  })
  quantity: number;

  @Column({
    name: 'unit_price', type: 'bigint',
    transformer: bigintTransformer,
  })
  unit_price: number;

  @Column({
    name: 'unit_cost', type: 'bigint', nullable: true,
    transformer: bigintTransformer,
  })
  unit_cost: number | null;

  @Column({
    name: 'discount_percent', type: 'numeric',
    precision: 5, scale: 2,
    transformer: decimalTransformer,
  })
  discount_percent: number;

  @Column({
    name: 'discount_amount', type: 'bigint',
    transformer: bigintTransformer,
  })
  discount_amount: number;

  @Column({ name: 'fiscal_period_id', nullable: true })
  fiscal_period_id: string | null;

  @CreateDateColumn({ name: 'applied_at', type: 'timestamptz' })
  applied_at: Date;

  // ─── Relations ────────────────────────────────────────────────
  @ManyToOne(() => DiscountCampaign, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaign_id' })
  campaign: DiscountCampaign;

  @ManyToOne(() => ProductDiscount, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'product_discount_id' })
  product_discount: ProductDiscount | null;
}