// src/modules/products/entities/product.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Check,
} from 'typeorm';
import { ProductCategory } from './product-category.entity';
import {
  bigintTransformer,
  decimalTransformer,
} from 'src/common/transformers/value-transformers';
import { GlobalProduct } from 'src/modules/global/entities/global-product.entity';

export enum InventoryMethod {
  FIFO = 'fifo',
  LIFO = 'lifo',
  WEIGHTED_AVERAGE = 'weighted_average',
}

@Entity('products')
@Index('idx_products_category', ['category_id'])
@Index('idx_products_company', ['company_id'])
@Index('idx_products_enabled', ['is_enabled'])
@Index('idx_products_sku', ['sku'])
@Check('inventory_method_check', `inventory_method IN ('fifo', 'lifo', 'weighted_average')`)
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true })
  company_id: string;

  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  category_id: string;

  @Column({ name: 'tafzil_id', type: 'uuid', nullable: true })
  tafzil_id: string;

  @Column({
    name: 'inventory_method',
    type: 'text',
    default: InventoryMethod.FIFO,
    nullable: false,
  })
  inventory_method: InventoryMethod;

  @Column({
    name: 'is_inventory_controlled',
    type: 'boolean',
    default: true,
    nullable: false,
  })
  is_inventory_controlled: boolean;

  @Column({
    name: 'default_warehouse_id',
    type: 'uuid',
    nullable: true,
  })
  default_warehouse_id: string;

  @Column({
    name: 'name',
    type: 'text',
    nullable: false,
  })
  name: string;

  @Column({
    name: 'sku',
    type: 'text',
    nullable: true,
  })
  sku: string;

  @Column({
    name: 'tafzil_code',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  tafzil_code: string;

  @Column({
    name: 'barcode',
    type: 'text',
    nullable: true,
  })
  barcode: string;

  @Column({
    name: 'unit',
    type: 'text',
    nullable: true,
  })
  unit: string;

  @Column({
    name: 'cost_price',
    type: 'bigint',
    nullable: true,
    transformer: bigintTransformer,
  })
  cost_price: number;

  @Column({
    name: 'sale_price',
    type: 'bigint',
    nullable: true,
    transformer: bigintTransformer,
  })
  sale_price: number;

  @Column({
    name: 'vat_rate',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 9,
    transformer: decimalTransformer,
  })
  vat_rate: number;

  @Column({
    name: 'is_service',
    type: 'boolean',
    default: false,
  })
  is_service: boolean;

  @Column({
    name: 'is_active',
    type: 'boolean',
    default: true,
  })
  is_active: boolean;

  @Column({
    name: 'stock_quantity',
    type: 'decimal',
    precision: 18,
    scale: 4,
    default: 0,
    transformer: decimalTransformer,
  })
  stock_quantity: number;

  @Column({
    name: 'min_stock_level',
    type: 'decimal',
    precision: 18,
    scale: 4,
    default: 0,
    transformer: decimalTransformer,
  })
  min_stock_level: number;

  @Column({
    name: 'max_stock_level',
    type: 'decimal',
    precision: 18,
    scale: 4,
    nullable: true,
    transformer: decimalTransformer,
  })
  max_stock_level: number;

  @Column({
    name: 'weight',
    type: 'decimal',
    precision: 10,
    scale: 3,
    nullable: true,
    transformer: decimalTransformer,
  })
  weight: number;

  @Column({
    name: 'location',
    type: 'text',
    nullable: true,
  })
  location: string;

  @Column({
    name: 'image_url',
    type: 'text',
    nullable: true,
  })
  image_url: string;

  // ========== فیلدهای جدید مرتبط با سامانه مودیان ==========
  @Column({
    name: 'tax_product_id',
    type: 'varchar',
    length: 13,
    nullable: true,
  })
  tax_product_id: string;

  @Column({
    name: 'tax_unit_code',
    type: 'varchar',
    length: 8,
    nullable: true,
  })
  tax_unit_code: string;

  @Column({
    name: 'tax_vat_rate',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 9.0,
    transformer: decimalTransformer,
  })
  tax_vat_rate: number;

  // ========== روابط و تایم‌استمپ‌ها ==========
  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp without time zone',
    default: () => 'now()',
  })
  created_at: Date;

  @Column({
    name: 'created_by',
    type: 'uuid',
    nullable: true,
  })
  created_by: string;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp without time zone',
    default: () => 'now()',
  })
  updated_at: Date;

  @Column({
    name: 'updated_by',
    type: 'uuid',
    nullable: true,
  })
  updated_by: string;

  @Column({
    name: 'is_enabled',
    type: 'boolean',
    default: true,
  })
  is_enabled: boolean;

  @Column({
    name: 'notes',
    type: 'text',
    nullable: true,
  })
  notes: string;
 /**
   * لینک به کاتالوگ گلوبال.
   * NULL یعنی این محصول مستقل شرکت است (خارج از کاتالوگ).
   */
  @Index()
  @Column({ name: 'global_product_id', type: 'uuid', nullable: true })
  global_product_id: string | null;

  @ManyToOne(() => GlobalProduct, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'global_product_id' })
  global_product: GlobalProduct | null;

  /**
   * بارکد GS1 بین‌المللی (EAN-13 / UPC-A / GTIN-14).
   * کپی از global_products.gs1_barcode هنگام لینک.
   */
  @Column({ name: 'gs1_barcode', type: 'varchar', length: 14, nullable: true })
  gs1_barcode: string | null;

  /**
   * بارکد ملی ایران (۱۳ رقمی).
   */
  @Column({ name: 'national_barcode', type: 'varchar', length: 13, nullable: true })
  national_barcode: string | null;

  /**
   * بارکد کارتن ITF-14.
   */
  @Column({ name: 'carton_gs1_barcode', type: 'varchar', length: 14, nullable: true })
  carton_gs1_barcode: string | null;

  /**
   * barcode فعلی — بارکد عملیاتی/داخلی.
   * برای سازگاری با کد قبلی حفظ شده. ممکن است PLU ترازو یا کد داخلی باشد.
   */
  // @Column({ type: 'text', nullable: true })
  // barcode: string | null;   ← از قبل وجود دارد
  // ========== Relations ==========
  @ManyToOne(() => ProductCategory, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: ProductCategory;

  @ManyToOne('Tafzil', { nullable: true })
  @JoinColumn({ name: 'tafzil_id' })
  tafzil: any;
}