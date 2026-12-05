// src/modules/invoices/entities/invoice.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Company } from '../../companies/company.entity';
import { Party } from '../../parties/entities/party.entity';
import { User } from '../../users/user.entity';
import { InvoiceItem } from './invoice-item.entity';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';

export enum WarehouseStatus {
  PENDING = 'pending',
  PARTIAL = 'partial',
  COMPLETED = 'completed',
}


@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'uuid' })
  company_id: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'party_id', type: 'uuid' })
  party_id: string;

  @ManyToOne(() => Party)
  @JoinColumn({ name: 'party_id' })
  party: Party;

  @Column({ name: 'invoice_number', type: 'varchar', length: 50, nullable: true })
  invoice_number: string;

  @Column({ name: 'date', type: 'date' })
  date: Date;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  due_date: Date;

  @Column({
    name: 'status',
    type: 'varchar',
    length: 20,
    default: 'issued',
  })
  status: string;

  @Column({
    name: 'type',
    type: 'varchar',
    length: 20,
  })
  type: string; // sale, purchase, sale_return, purchase_return

  @Column({
    name: 'warehouse_status',
    type: 'enum',
    enum: WarehouseStatus,
    default: WarehouseStatus.PENDING,
  })
  warehouse_status: WarehouseStatus;

  @Column({ name: 'fiscal_period_id', type: 'uuid', nullable: true })
  fiscal_period_id: string;

  @Column({
    name: 'warehouse_date',
    type: 'date',
    nullable: true,
  })
  warehouse_date: Date;

  @Column({
    name: 'warehouse_user_id',
    type: 'uuid',
    nullable: true,
  })
  warehouse_user_id: string;

  @Column({ name: 'subtotal', type: 'bigint', transformer: bigintTransformer, default: 0 })
  subtotal: number;

  @Column({ name: 'vat_amount', type: 'bigint', transformer: bigintTransformer, default: 0 })
  vat_amount: number;

  @Column({ name: 'vat_rate', type: 'bigint', default: 0 })
  vat_rate: number;

  @Column({ name: 'transport_fee', type: 'bigint', transformer: bigintTransformer, default: 0 })
  transport_fee: number;

  @Column({ name: 'discount_amount', type: 'bigint', transformer: bigintTransformer, default: 0 })
  discount_amount: number;

  @Column({ name: 'discount_percent', type: 'decimal', precision: 5, scale: 2, default: 0, transformer: decimalTransformer })
  discount_percent: number;

  @Column({ name: 'total_amount', type: 'bigint', transformer: bigintTransformer, default: 0 })
  total_amount: number;

  @Column({ name: 'currency_code', type: 'varchar', length: 10, default: 'IRR' })
  currency_code: string;

  @Column({ name: 'exchange_rate', type: 'decimal', precision: 18, scale: 2, default: 1, transformer: decimalTransformer })
  exchange_rate: number;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'notes', type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'terms_and_conditions', type: 'text', nullable: true })
  terms_and_conditions: string;

  @Column({ name: 'internal_comments', type: 'text', nullable: true })
  internal_comments: string;

  @Column({ name: 'journal_entry_id', type: 'uuid', nullable: true })
  journal_entry_id: string;

  @Column({ name: 'journal_entry_number', type: 'varchar', length: 50, nullable: true })
  journal_entry_number: string;

  @Column({ name: 'party_name', type: 'varchar', length: 50, nullable: true })
  party_name: string;

  // ========== فیلدهای جدید مرتبط با سامانه مودیان ==========
  @Column({ name: 'tax_id', type: 'varchar', length: 22, nullable: true })
  tax_id: string;

  @Column({ name: 'tax_status', type: 'varchar', length: 20, default: 'DRAFT' })
  tax_status: string;

  @Column({ name: 'reference_number', type: 'varchar', length: 36, nullable: true })
  reference_number: string;

  @Column({ name: 'uid', type: 'varchar', length: 36, nullable: true })
  uid: string;

  @Column({ name: 'sent_to_tax_at', type: 'timestamp', nullable: true })
  sent_to_tax_at: Date;

  @Column({ name: 'tax_error_data', type: 'jsonb', nullable: true })
  tax_error_data: any;

  @Column({ name: 'tax_sign', type: 'text', nullable: true })
  tax_sign: string;

  @Column({ name: 'tax_memory_id', type: 'varchar', length: 6, nullable: true })
  tax_memory_id: string;

  @Column({ name: 'indatim', type: 'bigint', nullable: true })
  indatim: number; // Unix timestamp (میلی‌ثانیه)

  @Column({ name: 'indati2m', type: 'bigint', nullable: true })
  indati2m: number; // Unix timestamp (میلی‌ثانیه)

  @Column({ name: 'inty', type: 'smallint', nullable: true })
  inty: number; // 1, 2, 3

  @Column({ name: 'inp', type: 'smallint', default: 1 })
  inp: number; // الگو (همیشه 1 برای فروش عمومی)

  @Column({ name: 'ins', type: 'smallint', default: 1 })
  ins: number; // موضوع (1=اصلی)

  @Column({ name: 'setm', type: 'smallint', default: 1 })
  setm: number; // روش تسویه

  @Column({ name: 'buyer_type', type: 'smallint', nullable: true })
  buyer_type: number; // 1=حقیقی، 2=حقوقی، 3=مشارکت مدنی، 4=اتباع غیر ایرانی

  @Column({ name: 'buyer_national_id', type: 'varchar', length: 12, nullable: true })
  buyer_national_id: string;

  @Column({ name: 'buyer_economic_code', type: 'varchar', length: 14, nullable: true })
  buyer_economic_code: string;

  @Column({ name: 'total_vat', type: 'bigint', default: 0 })
  total_vat: number;

  @Column({ name: 'total_other_tax', type: 'bigint', default: 0 })
  total_other_tax: number;

  @Column({ name: 'cash_amount', type: 'bigint', default: 0 })
  cash_amount: number;

  @Column({ name: 'credit_amount', type: 'bigint', default: 0 })
  credit_amount: number;

  // ========== روابط ==========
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

  @OneToMany(() => InvoiceItem, (item) => item.invoice, { cascade: true })
  items: InvoiceItem[];
}