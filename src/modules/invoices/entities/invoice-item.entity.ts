// src/modules/invoices/entities/invoice-item.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Invoice } from './invoice.entity';
import { Product } from '../../products/entities/product.entity';
import { Warehouse } from '../../inventory/entities/warehouse.entity';
import { User } from '../../users/user.entity';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';

export enum WarehouseStatus {
  PENDING = 'pending',
  PARTIAL = 'partial',
  COMPLETED = 'completed',
}

@Entity('invoice_items')
export class InvoiceItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'uuid' })
  company_id: string;

  @Column({ name: 'invoice_id', type: 'uuid' })
  invoice_id: string;

  @ManyToOne(() => Invoice, (invoice) => invoice.items)
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @Column({ name: 'fiscal_period_id', type: 'uuid', nullable: true })
  fiscal_period_id: string;

  @Column({ name: 'product_id', type: 'uuid', nullable: true })
  product_id: string;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'quantity', type: 'decimal', precision: 18, scale: 4, default: 0, transformer: decimalTransformer })
  quantity: number;

  @Column({ name: 'unit_price', type: 'bigint', transformer: bigintTransformer, default: 0 })
  unit_price: number;

  @Column({ name: 'discount', type: 'bigint', transformer: bigintTransformer, default: 0 })
  discount: number;

  @Column({ name: 'discount_percent', type: 'decimal', precision: 5, scale: 2, default: 0, transformer: decimalTransformer })
  discount_percent: number;

  @Column({ name: 'vat_rate', type: 'decimal', precision: 5, scale: 2, default: 9, transformer: decimalTransformer })
  vat_rate: number;

  @Column({ name: 'vat_amount', type: 'bigint', transformer: bigintTransformer, default: 0 })
  vat_amount: number;

  @Column({ name: 'tax_rate', type: 'decimal', precision: 5, scale: 2, nullable: true })
  tax_rate: number;

  @Column({ name: 'tax_amount', type: 'bigint', nullable: true })
  tax_amount: number;

  @Column({ name: 'total', type: 'bigint', transformer: bigintTransformer, default: 0 })
  total: number;

  @Column({ name: 'warehouse_processed_qty', type: 'decimal', precision: 18, scale: 4, default: 0, transformer: decimalTransformer })
  warehouse_processed_qty: number;

  @Column({ name: 'actual_unit_cost', type: 'bigint', transformer: bigintTransformer, default: 0 })
  actual_unit_cost: number;

  @Column({
    name: 'warehouse_status',
    type: 'enum',
    enum: WarehouseStatus,
    default: WarehouseStatus.PENDING,
  })
  warehouse_status: WarehouseStatus;

  @Column({ name: 'warehouse_notes', type: 'text', nullable: true })
  warehouse_notes: string;

  @Column({ name: 'warehouse_id', type: 'uuid', nullable: true })
  warehouse_id: string;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  // ========== فیلدهای جدید مرتبط با سامانه مودیان ==========
  @Column({ name: 'tax_product_id', type: 'varchar', length: 13, nullable: true })
  tax_product_id: string;

  @Column({ name: 'tax_unit_code', type: 'varchar', length: 8, nullable: true })
  tax_unit_code: string;

  @Column({ name: 'other_tax_amount', type: 'bigint', default: 0 })
  other_tax_amount: number;

  @Column({ name: 'total_item', type: 'bigint', default: 0 })
  total_item: number;

  // ========== روابط و تایم‌استمپ‌ها ==========
  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  created_at: Date;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  created_by: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updated_at: Date;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updated_by: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by' })
  updater: User;

  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  is_enabled: boolean;

  @Column({ name: 'notes', type: 'text', nullable: true })
  notes: string;
}