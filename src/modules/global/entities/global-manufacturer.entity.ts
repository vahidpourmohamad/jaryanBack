// src/modules/global-catalog/entities/global-manufacturer.entity.ts

import {
  Entity, Column, PrimaryGeneratedColumn,
  CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

/** موجودیت تولیدکننده محصولات (گلوبال). */
@Entity('global_manufacturers')
export class GlobalManufacturer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** کد یکتای تولیدکننده — در جدول products به عنوان manufacturer_code. */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 30 })
  code: string;

  /** نام فارسی. */
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /** نام لاتین. */
  @Column({ name: 'name_en', type: 'varchar', length: 255, nullable: true })
  name_en: string | null;

  /** کد کشور ISO 3166-1 alpha-2. */
  @Column({ name: 'country_code', type: 'char', length: 2, default: 'IR' })
  country_code: string;

  /** شناسه ملی/کد اقتصادی. */
  @Column({ name: 'national_id', type: 'varchar', length: 20, nullable: true })
  national_id: string | null;

  /** وب‌سایت. */
  @Column({ type: 'varchar', length: 255, nullable: true })
  website: string | null;

  /** آدرس لوگو. */
  @Column({ name: 'logo_url', type: 'text', nullable: true })
  logo_url: string | null;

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

  @Column({ type: 'text', nullable: true })
  notes: string | null;
}