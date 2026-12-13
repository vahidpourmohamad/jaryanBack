// src/modules/global-catalog/entities/raw-product.entity.ts

import {
  Entity, Column, PrimaryGeneratedColumn, CreateDateColumn,
  ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { Unit } from './unit.entity';
import { Brand } from './brand.entity';

/**
 * محصول خام وارد‌شده از فایل اکسل/CSV.
 * این جدول staging است و بین همه شرکت‌ها مشترک.
 */
@Entity({ name: 'محصولات خام' })
export class RawProduct {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'import_batch_id', nullable: true })
  import_batch_id: number | null;

  @Column({ name: 'source_row', nullable: true })
  source_row: number | null;

  @Column({ name: 'name_original', type: 'text' })
  name_original: string;

  @Column({ name: 'name_normalized', type: 'text' })
  name_normalized: string;

  @Column({ name: 'brand_id', nullable: true })
  brand_id: number | null;

  @ManyToOne(() => Brand, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'brand_id' })
  brand: Brand | null;

  @Column({ name: 'product_type', type: 'varchar', length: 100, nullable: true })
  product_type: string | null;

  @Column({ type: 'text', nullable: true })
  flavor: string | null;

  @Column({ name: 'fat_percent', type: 'numeric', precision: 5, scale: 2, nullable: true })
  fat_percent: string | null;

  @Column({ name: 'weight_value', type: 'numeric', precision: 10, scale: 2, nullable: true })
  weight_value: string | null;

  @Column({ name: 'weight_unit_id', nullable: true })
  weight_unit_id: number | null;

  @ManyToOne(() => Unit, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'weight_unit_id' })
  weight_unit: Unit | null;

  @Column({ name: 'package_count', nullable: true })
  package_count: number | null;

  @Column({ type: 'text', nullable: true })
  attributes: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  category: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  subcategory: string | null;

  @Index()
  @Column({ type: 'varchar', length: 64, nullable: true })
  barcode: string | null;

  @Column({ name: 'image_1', type: 'text', nullable: true })
  image_1: string | null;

  @Column({ name: 'image_2', type: 'text', nullable: true })
  image_2: string | null;

  @Column({ name: 'image_3', type: 'text', nullable: true })
  image_3: string | null;

  @Column({ name: 'raw_json', type: 'jsonb', nullable: true })
  raw_json: Record<string, any> | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  created_at: Date;
}