// src/modules/discounts/entities/discount-campaign.entity.ts
import {
  Entity, Column, PrimaryGeneratedColumn,
  CreateDateColumn, UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import {
  bigintTransformer, decimalTransformer,
} from 'src/common/transformers/value-transformers';
import { DiscountMode, DiscountStrategy, BudgetBasis } from './discount.enums';
import { ProductDiscount } from './product-discount.entity';

@Entity('discount_campaigns')
export class DiscountCampaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'name', type: 'varchar', length: 200 })
  name: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string | null;

  // ─── مدل و اولویت ─────────────────────────────────────────────
  @Column({
    name: 'discount_mode', type: 'varchar', length: 20,
    default: DiscountMode.PROMO,
  })
  discount_mode: DiscountMode;

  @Column({ name: 'priority', type: 'int', default: 50 })
  priority: number;

  @Column({
    name: 'strategy', type: 'varchar', length: 30,
    default: DiscountStrategy.BALANCED,
  })
  strategy: DiscountStrategy;

  // ─── بودجه ────────────────────────────────────────────────────
  @Column({
    name: 'budget_percent', type: 'numeric',
    precision: 5, scale: 2, default: 3,
    transformer: decimalTransformer,
  })
  budget_percent: number;

  @Column({
    name: 'budget_basis', type: 'varchar', length: 30,
    default: BudgetBasis.SALES_ROLLING,
  })
  budget_basis: BudgetBasis;

  @Column({
    name: 'fixed_budget', type: 'bigint', default: 0,
    transformer: bigintTransformer,
  })
  fixed_budget: number;

  @Column({ name: 'budget_lookback_days', type: 'int', default: 30 })
  budget_lookback_days: number;

  @Column({
    name: 'max_budget_profit_ratio', type: 'numeric',
    precision: 5, scale: 2, default: 50,
    transformer: decimalTransformer,
  })
  max_budget_profit_ratio: number;

  @Column({
    name: 'pacing_slack', type: 'numeric',
    precision: 4, scale: 2, default: 1.5,
    transformer: decimalTransformer,
  })
  pacing_slack: number;

  // ─── دوره ─────────────────────────────────────────────────────
  @Column({ name: 'start_date', type: 'date' })
  start_date: string;

  @Column({ name: 'end_date', type: 'date' })
  end_date: string;

  @Column({ name: 'is_continuous', default: false })
  is_continuous: boolean;

  // ─── قواعد سود و درصد ─────────────────────────────────────────
  @Column({
    name: 'max_percent_per_product', type: 'numeric',
    precision: 5, scale: 2, default: 20,
    transformer: decimalTransformer,
  })
  max_percent_per_product: number;

  @Column({
    name: 'min_percent_threshold', type: 'numeric',
    precision: 5, scale: 2, default: 2,
    transformer: decimalTransformer,
  })
  min_percent_threshold: number;

  @Column({
    name: 'allowed_percents', type: 'jsonb',
    default: () => "'[3,5,7,10,15,20,25,30]'::jsonb",
  })
  allowed_percents: number[];

  @Column({
    name: 'min_margin_after_discount', type: 'numeric',
    precision: 5, scale: 2, default: 8,
    transformer: decimalTransformer,
  })
  min_margin_after_discount: number;

  @Column({
    name: 'max_profit_giveaway_percent', type: 'numeric',
    precision: 5, scale: 2, default: 60,
    transformer: decimalTransformer,
  })
  max_profit_giveaway_percent: number;

  @Column({
    name: 'expected_uplift', type: 'numeric',
    precision: 4, scale: 2, default: 1.25,
    transformer: decimalTransformer,
  })
  expected_uplift: number;

  @Column({
    name: 'score_exponent', type: 'numeric',
    precision: 4, scale: 2, default: 2,
    transformer: decimalTransformer,
  })
  score_exponent: number;

  @Column({
    name: 'weights', type: 'jsonb',
    default: () => "'{}'::jsonb",
  })
  weights: Record<string, number>;

  // ─── انقضا و موجودی ──────────────────────────────────────────
  @Column({ name: 'expiry_urgent_days', type: 'int', default: 14 })
  expiry_urgent_days: number;

  @Column({ name: 'expiry_horizon_days', type: 'int', default: 60 })
  expiry_horizon_days: number;

  @Column({ name: 'min_cover_days', type: 'int', default: 3 })
  min_cover_days: number;

  // ─── چرخش (rolling) — NULL = از discount_settings ────────────
  @Column({ name: 'rotation_days', type: 'int', nullable: true })
  rotation_days: number | null;

  @Column({ name: 'cooldown_days', type: 'int', nullable: true })
  cooldown_days: number | null;

  @Column({ name: 'min_active_products', type: 'int', nullable: true })
  min_active_products: number | null;

  // ─── فیلترها ─────────────────────────────────────────────────
  @Column({ name: 'max_products_count', type: 'int', nullable: true })
  max_products_count: number | null;

  @Column({ name: 'category_ids', type: 'uuid', array: true, nullable: true })
  category_ids: string[] | null;

  @Column({
    name: 'min_stock_threshold', type: 'numeric',
    precision: 18, scale: 4, nullable: true, default: 0,
    transformer: decimalTransformer,
  })
  min_stock_threshold: number | null;

  @Column({
    name: 'min_margin_percent', type: 'numeric',
    precision: 5, scale: 2, nullable: true, default: 0,
    transformer: decimalTransformer,
  })
  min_margin_percent: number | null;

  // ─── حسابداری بودجه ──────────────────────────────────────────
  @Column({
    name: 'budget_total', type: 'bigint', default: 0,
    transformer: bigintTransformer,
  })
  budget_total: number;

  @Column({
    name: 'spent_amount', type: 'bigint', default: 0,
    transformer: bigintTransformer,
  })
  spent_amount: number;

  @Column({ name: 'last_recalc_at', type: 'timestamptz', nullable: true })
  last_recalc_at: Date | null;

  @Column({ name: 'last_reset_at', type: 'timestamptz', nullable: true })
  last_reset_at: Date | null;

  // ─── وضعیت ────────────────────────────────────────────────────
  @Column({ name: 'is_active', default: false })
  is_active: boolean;

  @Column({ name: 'activated_at', type: 'timestamptz', nullable: true })
  activated_at: Date | null;

  @Column({ name: 'activated_by', nullable: true })
  activated_by: string | null;

  @Column({ name: 'notes', type: 'text', nullable: true })
  notes: string | null;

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
  @OneToMany(() => ProductDiscount, (pd) => pd.campaign)
  product_discounts: ProductDiscount[];
}