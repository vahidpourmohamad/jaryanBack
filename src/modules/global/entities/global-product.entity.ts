// src/modules/global-catalog/entities/global-product.entity.ts

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { bigintTransformer } from 'src/common/transformers/value-transformers';
import { GlobalManufacturer } from './global-manufacturer.entity';
import { GlobalProductCategory } from './global-product-category.entity';

/**
 * موجودیت محصول گلوبال سوپرمارکتی.
 *
 * این جدول کاتالوگ مرجع محصولات است که بین همه شرکت‌ها (سوپرمارکت‌ها)
 * مشترک است. فیلدهای متغیر مانند قیمت فروش واقعی، موجودی انبار و
 * حداقل موجودی در جدول `products` هر شرکت نگهداری می‌شود.
 *
 * تمام مبالغ (last_price) به ریال و به صورت bigint (بدون اعشار) هستند.
 */
@Entity('global_products')
export class GlobalProduct {
  /** شناسه یکتا (UUID). */
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ===== ۱) بارکدها =====

  /** بارکد GS1 بین‌المللی (EAN-13 / UPC-A / GTIN-14) — یکتا در کل سیستم. */
  @Index({ unique: true })
  @Column({ name: 'gs1_barcode', type: 'varchar', length: 14, nullable: true })
  gs1_barcode: string | null;

  /** بارکد ملی ایران (کد ۱۳ رقمی) — یکتا در کل سیستم. */
  @Index({ unique: true })
  @Column({ name: 'national_barcode', type: 'varchar', length: 13, nullable: true })
  national_barcode: string | null;

  /** بارکد کارتن (ITF-14) — برای انبارش عمده. */
  @Column({ name: 'carton_gs1_barcode', type: 'varchar', length: 14, nullable: true })
  carton_gs1_barcode: string | null;

  // ===== ۲) نام و توضیحات =====

  /** نام فارسی محصول (الزامی). */
  @Index()
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /** نام لاتین/انگلیسی محصول. */
  @Column({ name: 'name_en', type: 'varchar', length: 255, nullable: true })
  name_en: string | null;

  /** توضیح کامل محصول. */
  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** توضیح کوتاه برای نمایش در POS. */
  @Column({ name: 'short_description', type: 'varchar', length: 500, nullable: true })
  short_description: string | null;

  /** کلمات کلیدی برای جستجو. */
  @Column({ type: 'text', array: true, nullable: true })
  keywords: string[] | null;

  // ===== ۳) تولیدکننده و برند =====

  /** کد تولیدکننده (ارجاع منطقی به global_manufacturers.code). */
  @Column({ name: 'manufacturer_code', type: 'varchar', length: 30, nullable: true })
  manufacturer_code: string | null;

  /** شناسه تولیدکننده (FK). */
  @Column({ name: 'manufacturer_id', type: 'uuid', nullable: true })
  manufacturer_id: string | null;

  /** نام تجاری/برند (ممکن است با تولیدکننده متفاوت باشد). */
  @Column({ name: 'brand_name', type: 'varchar', length: 100, nullable: true })
  brand_name: string | null;

  /** ارتباط با جدول تولیدکنندگان. */
  @ManyToOne(() => GlobalManufacturer, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'manufacturer_id' })
  manufacturer: GlobalManufacturer | null;

  // ===== ۴) دسته‌بندی =====

  /** کد دسته (ارجاع منطقی به global_product_categories.code). */
  @Column({ name: 'category_code', type: 'varchar', length: 30, nullable: true })
  category_code: string | null;

  /** شناسه دسته (FK). */
  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  category_id: string | null;

  /** زیرشاخه متنی (برای درخت‌های ساده). */
  @Column({ name: 'sub_category', type: 'varchar', length: 100, nullable: true })
  sub_category: string | null;

  /** ارتباط با جدول دسته‌بندی. */
  @ManyToOne(() => GlobalProductCategory, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'category_id' })
  category: GlobalProductCategory | null;

  // ===== ۵) قیمت مرجع =====

  /**
   * آخرین قیمت مرجع (پیشنهادی/مصوب) به ریال.
   * bigint بدون اعشار — چون ریال پول خرد ندارد.
   */
  @Column({
    name: 'last_price',
    type: 'bigint',
    transformer: bigintTransformer,
    default: 0,
  })
  last_price: number;

  /** زمان آخرین به‌روزرسانی قیمت مرجع. */
  @Column({ name: 'last_price_updated_at', type: 'timestamptz', nullable: true })
  last_price_updated_at: Date | null;

  // ===== ۶) رسانه =====

  /** آدرس تصویر اصلی محصول (URL). */
  @Column({ name: 'main_image_url', type: 'text', nullable: true })
  main_image_url: string | null;

  /** آرایه آدرس سایر تصاویر. */
  @Column({ name: 'image_urls', type: 'jsonb', default: () => "'[]'::jsonb" })
  image_urls: string[];

  // ===== ۷) مشخصات فیزیکی =====

  /** واحد پایه فروش: piece | kg | gram | liter | ml | pack | box. */
  @Column({ name: 'base_unit', type: 'varchar', length: 20, default: 'piece' })
  base_unit: string;

  /** وزن واحد پایه به گرم (بدون اعشار). */
  @Column({
    name: 'weight_grams',
    type: 'bigint',
    transformer: bigintTransformer,
    default: 0,
  })
  weight_grams: number;

  /** حجم واحد پایه به میلی‌لیتر (بدون اعشار). */
  @Column({
    name: 'volume_ml',
    type: 'bigint',
    transformer: bigintTransformer,
    default: 0,
  })
  volume_ml: number;

  /** طول بسته‌بندی به میلی‌متر. */
  @Column({ name: 'length_mm', type: 'int', default: 0 })
  length_mm: number;

  /** عرض بسته‌بندی به میلی‌متر. */
  @Column({ name: 'width_mm', type: 'int', default: 0 })
  width_mm: number;

  /** ارتفاع بسته‌بندی به میلی‌متر. */
  @Column({ name: 'height_mm', type: 'int', default: 0 })
  height_mm: number;

  // ===== ۸) بسته‌بندی =====

  /** تعداد واحد پایه در هر کارتن (مثلاً ۲۴). */
  @Column({ name: 'units_per_carton', type: 'int', default: 1 })
  units_per_carton: number;

  /** وزن کل کارتن به گرم. */
  @Column({
    name: 'carton_weight_grams',
    type: 'bigint',
    transformer: bigintTransformer,
    default: 0,
  })
  carton_weight_grams: number;

  /** نوع بسته‌بندی: bottle | box | bag | can | jar | sachet | pouch | ... */
  @Column({ name: 'packaging_type', type: 'varchar', length: 50, nullable: true })
  packaging_type: string | null;

  // ===== ۹) عمر مفید و نگهداری =====

  /** عمر مفید (روز) از تاریخ تولید تا انقضا. */
  @Column({ name: 'shelf_life_days', type: 'int', nullable: true })
  shelf_life_days: number | null;

  /** حداقل عمر مفید قابل قبول هنگام خرید از تأمین‌کننده (روز). */
  @Column({ name: 'min_shelf_life_at_receipt', type: 'int', nullable: true })
  min_shelf_life_at_receipt: number | null;

  /** شرایط نگهداری: ambient | refrigerated | frozen | cool_dry. */
  @Column({ name: 'storage_conditions', type: 'varchar', length: 30, default: 'ambient' })
  storage_conditions: string;

  /** حداقل دمای نگهداری (سانتی‌گراد). */
  @Column({ name: 'storage_temp_min_c', type: 'int', nullable: true })
  storage_temp_min_c: number | null;

  /** حداکثر دمای نگهداری (سانتی‌گراد). */
  @Column({ name: 'storage_temp_max_c', type: 'int', nullable: true })
  storage_temp_max_c: number | null;

  // ===== ۱۰) تازگی و رژیم =====

  /** آیا محصول تازه است؟ (میوه، سبزی، گوشت تازه، لبنیات تازه). */
  @Column({ name: 'is_fresh', type: 'boolean', default: false })
  is_fresh: boolean;

  /** آیا منجمد است؟ */
  @Column({ name: 'is_frozen', type: 'boolean', default: false })
  is_frozen: boolean;

  /** آیا ارگانیک است؟ */
  @Column({ name: 'is_organic', type: 'boolean', default: false })
  is_organic: boolean;

  /** آیا حلال است؟ */
  @Column({ name: 'is_halal', type: 'boolean', default: true })
  is_halal: boolean;

  /** آیا وگان است؟ */
  @Column({ name: 'is_vegan', type: 'boolean', default: false })
  is_vegan: boolean;

  // ===== ۱۱) انطباق و مقررات =====

  /** کشور سازنده (ISO 3166-1 alpha-2). */
  @Column({ name: 'country_of_origin', type: 'char', length: 2, default: 'IR' })
  country_of_origin: string;

  /** درصد مالیات بر ارزش افزوده (مثلاً 9.00 برای ۹٪). */
  @Column({ name: 'tax_rate', type: 'numeric', precision: 5, scale: 2, default: 0 })
  tax_rate: string; // numeric به صورت string برمی‌گردد

  /** آیا نسخه‌ای است؟ */
  @Column({ name: 'is_prescription', type: 'boolean', default: false })
  is_prescription: boolean;

  /** آیا الکلی است؟ */
  @Column({ name: 'is_alcoholic', type: 'boolean', default: false })
  is_alcoholic: boolean;

  /** آیا تنباکو/سیگار است؟ */
  @Column({ name: 'is_tobacco', type: 'boolean', default: false })
  is_tobacco: boolean;

  /** آیا محدودیت سنی دارد؟ */
  @Column({ name: 'age_restricted', type: 'boolean', default: false })
  age_restricted: boolean;

  /** آلرژن‌ها: ["milk","peanut","gluten"]. */
  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  allergens: string[];

  /** جدول ارزش غذایی: {"calories":250,"protein_g":5,...}. */
  @Column({ name: 'nutrition_facts', type: 'jsonb', default: () => "'{}'::jsonb" })
  nutrition_facts: Record<string, any>;

  // ===== ۱۲) متادیتا =====

  /** فیلدهای اضافی (بدون نیاز به migration). */
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  attributes: Record<string, any>;

  /** آیا اطلاعات توسط ادمین تأیید شده؟ */
  @Column({ name: 'is_verified', type: 'boolean', default: false })
  is_verified: boolean;

  /** وضعیت فعال بودن. */
  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  is_enabled: boolean;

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