// src/inventory/entities/inventory-layer.entity.ts (نسخه کامل با ایندکس‌های شرطی)
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Check,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import {
  bigintTransformer,
  decimalTransformer,
} from 'src/common/transformers/value-transformers';

@Entity('inventory_layers')
export class InventoryLayer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'product_id', type: 'uuid' })
  product_id: string;

  @Column({ name: 'warehouse_id', type: 'uuid' })
  warehouse_id: string;

  @Column({ name: 'company_id', type: 'uuid' })
  company_id: string;

  @Column({
    name: 'receipt_transaction_id',
    type: 'uuid',
    nullable: true,
  })
  receipt_transaction_id: string;

  @Column({
    name: 'unit_cost',
    type: 'bigint',
    nullable: false,
    transformer: bigintTransformer,
  })
  unit_cost: number;

  @Column({
    name: 'initial_quantity',
    type: 'decimal',
    precision: 18,
    scale: 4,
    nullable: false,
    transformer: decimalTransformer,
  })
  initial_quantity: number;

  @Column({
    name: 'remaining_quantity',
    type: 'decimal',
    precision: 18,
    scale: 4,
    nullable: false,
    default: 0,
    transformer: decimalTransformer,
  })
  remaining_quantity: number;

  @Column({
    name: 'layer_date',
    type: 'date',
    nullable: false,
    default: () => 'CURRENT_DATE',
  })
  layer_date: Date;

  @Column({
    name: 'is_closed',
    type: 'boolean',
    default: false,
  })
  is_closed: boolean;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp without time zone',
    default: () => 'now()',
  })
  created_at: Date;

  @Column({
    name: 'is_enabled',
    type: 'boolean',
    default: true,
  })
  is_enabled: boolean;

  // ========== Relations ==========
  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
