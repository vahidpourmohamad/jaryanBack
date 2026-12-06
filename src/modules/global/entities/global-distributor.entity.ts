// src/modules/global-catalog/entities/global-distributor.entity.ts

import {
  Entity, Column, PrimaryGeneratedColumn, CreateDateColumn,
  UpdateDateColumn, Index,
} from 'typeorm';

/**
 * توزیع‌کننده گلوبال.
 *
 * این جدول فقط اطلاعات هویتی و تماس توزیع‌کننده را نگه می‌دارد.
 * جزئیات تجاری/قراردادی (شرایط پرداخت، سقف اعتبار و ...) در جداول
 * اختصاصی هر شرکت (company_*) نگهداری می‌شود.
 *
 * نکته: این جدول مستقل از شرکت‌هاست و `company_id` ندارد.
 */
@Entity('global_distributors')
export class GlobalDistributor {
  /** شناسه یکتا (UUID). */
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** کد یکتای داخلی سیستم (مثلاً DIST-0001). */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 30 })
  code: string;

  /** شناسه ملی. */
  @Column({ name: 'national_id', type: 'varchar', length: 20, nullable: true })
  national_id: string | null;

  /** کد اقتصادی. */
  @Column({ name: 'economic_code', type: 'varchar', length: 20, nullable: true })
  economic_code: string | null;

  /** شماره ثبت شرکت. */
  @Column({ name: 'registration_number', type: 'varchar', length: 20, nullable: true })
  registration_number: string | null;

  /** نام فارسی توزیع‌کننده. */
  @Index()
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /** نام لاتین. */
  @Column({ name: 'name_en', type: 'varchar', length: 255, nullable: true })
  name_en: string | null;

  /** نام تجاری کوتاه. */
  @Column({ name: 'brand_name', type: 'varchar', length: 100, nullable: true })
  brand_name: string | null;

  /** تلفن ثابت. */
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  /** تلفن همراه. */
  @Column({ type: 'varchar', length: 20, nullable: true })
  mobile: string | null;

  /** ایمیل. */
  @Column({ type: 'varchar', length: 120, nullable: true })
  email: string | null;

  /** وب‌سایت. */
  @Column({ type: 'varchar', length: 255, nullable: true })
  website: string | null;

  /** فکس. */
  @Column({ type: 'varchar', length: 20, nullable: true })
  fax: string | null;

  /** کد کشور ISO 3166-1 alpha-2. */
  @Column({ name: 'country_code', type: 'char', length: 2, default: 'IR' })
  country_code: string;

  /** استان. */
  @Column({ type: 'varchar', length: 50, nullable: true })
  province: string | null;

  /** شهر. */
  @Column({ type: 'varchar', length: 50, nullable: true })
  city: string | null;

  /** آدرس کامل. */
  @Column({ type: 'text', nullable: true })
  address: string | null;

  /** کد پستی. */
  @Column({ name: 'postal_code', type: 'varchar', length: 15, nullable: true })
  postal_code: string | null;

  /** نام شخص تماس. */
  @Column({ name: 'contact_person_name', type: 'varchar', length: 120, nullable: true })
  contact_person_name: string | null;

  /** تلفن شخص تماس. */
  @Column({ name: 'contact_person_phone', type: 'varchar', length: 20, nullable: true })
  contact_person_phone: string | null;

  /** سمت شخص تماس. */
  @Column({ name: 'contact_person_role', type: 'varchar', length: 60, nullable: true })
  contact_person_role: string | null;

  /** آدرس لوگو. */
  @Column({ name: 'logo_url', type: 'text', nullable: true })
  logo_url: string | null;

  /** شناسه تفصیلی حسابداری. */
  @Column({ name: 'tafzil_id', type: 'uuid', nullable: true })
  tafzil_id: string | null;

  /** کد تفصیلی حسابداری. */
  @Column({ name: 'tafzil_code', type: 'varchar', length: 20, nullable: true })
  tafzil_code: string | null;

  /**
   * آیا توسط ادمین مرکزی تأیید شده است؟
   * فقط تأییدشده‌ها در جستجوی عمومی سوپرمارکت‌ها دیده می‌شوند.
   */
  @Column({ name: 'is_verified', type: 'boolean', default: false })
  is_verified: boolean;

  /** وضعیت فعال بودن. */
  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  is_enabled: boolean;

  /** فیلدهای اضافی (بدون نیاز به migration). */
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