// src/modules/global-catalog/entities/global-product-price-history.entity.ts

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { bigintTransformer } from 'src/common/transformers/value-transformers';
import { GlobalProduct } from './global-product.entity';

/**
 * تاریخچه تغییرات قیمت مرجع محصول گلوبال.
 *
 * این رکوردها به‌صورت خودکار توسط تریگر دیتابیس ثبت می‌شوند و
 * نباید مستقیماً در سرویس ایجاد یا حذف شوند (read-only).
 * تنها فیلد `notes` قابل ویرایش دستی است.
 */
@Entity('global_product_price_history')
export class GlobalProductPriceHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'global_product_id', type: 'uuid' })
  global_product_id: string;

  @ManyToOne(() => GlobalProduct, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'global_product_id' })
  product: GlobalProduct;

  /** قیمت قبلی به ریال. */
  @Column({
    name: 'old_price',
    type: 'bigint',
    transformer: bigintTransformer,
    default: 0,
  })
  old_price: number;

  /** قیمت جدید به ریال. */
  @Column({
    name: 'new_price',
    type: 'bigint',
    transformer: bigintTransformer,
    default: 0,
  })
  new_price: number;

  /** اختلاف قیمت (new - old) به ریال. */
  @Column({
    name: 'price_diff',
    type: 'bigint',
    transformer: bigintTransformer,
    default: 0,
  })
  price_diff: number;

  /** درصد تغییر. */
  @Column({
    name: 'change_percent',
    type: 'numeric',
    precision: 8,
    scale: 2,
    nullable: true,
  })
  change_percent: string | null;

  /** نوع تغییر. */
  @Column({ name: 'change_type', type: 'varchar', length: 30, default: 'manual' })
  change_type: string;

  /** دلیل تغییر. */
  @Column({ name: 'change_reason', type: 'varchar', length: 500, nullable: true })
  change_reason: string | null;

  /** ارجاع اختیاری. */
  @Column({ name: 'reference_id', type: 'uuid', nullable: true })
  reference_id: string | null;

  @Column({ name: 'reference_type', type: 'varchar', length: 50, nullable: true })
  reference_type: string | null;

  @Column({ name: 'changed_at', type: 'timestamptz' })
  changed_at: Date;

  @Column({ name: 'changed_by', type: 'uuid', nullable: true })
  changed_by: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;
}