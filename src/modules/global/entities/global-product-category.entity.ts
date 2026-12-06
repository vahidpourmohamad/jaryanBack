// src/modules/global-catalog/entities/global-product-category.entity.ts

import {
  Entity, Column, PrimaryGeneratedColumn,
  CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn,
} from 'typeorm';

/** موجودیت دسته‌بندی درختی محصولات (گلوبال). */
@Entity('global_product_categories')
export class GlobalProductCategory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** کد یکتای دسته. */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 30 })
  code: string;

  /** نام فارسی. */
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /** نام لاتین. */
  @Column({ name: 'name_en', type: 'varchar', length: 255, nullable: true })
  name_en: string | null;

  /** شناسه دسته والد. */
  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parent_id: string | null;

  @ManyToOne(() => GlobalProductCategory, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'parent_id' })
  parent: GlobalProductCategory | null;

  /** سطح درخت (۱ = ریشه). */
  @Column({ type: 'int', default: 1 })
  level: number;

  /** آدرس آیکن. */
  @Column({ name: 'icon_url', type: 'text', nullable: true })
  icon_url: string | null;

  /** رنگ HEX. */
  @Column({ name: 'color_hex', type: 'varchar', length: 9, nullable: true })
  color_hex: string | null;

  /** ترتیب نمایش. */
  @Column({ name: 'display_order', type: 'int', default: 0 })
  display_order: number;

  /** وضعیت فعال. */
  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  is_enabled: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  created_by: string | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updated_by: string | null;
}