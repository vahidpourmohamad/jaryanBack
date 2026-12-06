// src/modules/global-catalog/entities/global-distributor-product.entity.ts

import {
  Entity, Column, PrimaryGeneratedColumn, CreateDateColumn,
  UpdateDateColumn, ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { GlobalDistributor } from './global-distributor.entity';
import { GlobalProduct } from './global-product.entity';

/**
 * اتصال ساده توزیع‌کننده ↔ محصول.
 *
 * ویژگی‌ها:
 *  - هر توزیع‌کننده می‌تواند تعداد نامحدود محصول داشته باشد.
 *  - دو توزیع‌کننده می‌توانند همان محصول را داشته باشند.
 *  - هر جفت (توزیع‌کننده، محصول) فقط یک رکورد فعال دارد.
 *
 * توجه: هیچ فیلد قیمت/موجودی/زمان تحویل اینجا نیست.
 * آن‌ها در جداول اختصاصی هر شرکت قرار می‌گیرند.
 */
@Entity('global_distributor_products')
export class GlobalDistributorProduct {
  /** شناسه یکتا. */
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** شناسه توزیع‌کننده. */
  @Index()
  @Column({ name: 'distributor_id', type: 'uuid' })
  distributor_id: string;

  @ManyToOne(() => GlobalDistributor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'distributor_id' })
  distributor: GlobalDistributor;

  /** شناسه محصول گلوبال. */
  @Index()
  @Column({ name: 'global_product_id', type: 'uuid' })
  global_product_id: string;

  @ManyToOne(() => GlobalProduct, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'global_product_id' })
  product: GlobalProduct;

  /**
   * وضعیت اتصال.
   * غیرفعال = قطع اتصال بدون حذف فیزیکی (سابقه حفظ می‌شود).
   */
  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  is_enabled: boolean;

  /** فیلدهای اضافی (اختیاری). */
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  attributes: Record<string, any>;

  /** یادداشت آزاد. */
  @Column({ type: 'text', nullable: true })
  notes: string | null;

  // ===== ایجاد/ویرایش =====

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  created_by: string | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updated_by: string | null;
}