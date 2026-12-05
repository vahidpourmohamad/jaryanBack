// src/inventory/entities/inventory-transaction.entity.ts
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
import {
  bigintTransformer,
  decimalTransformer,
} from 'src/common/transformers/value-transformers';

export enum InventoryTransactionType {
  IN = 'in',
  OUT = 'out',
  TRANSFER_IN = 'transfer_in',
  TRANSFER_OUT = 'transfer_out',
  ADJUSTMENT_IN = 'adjustment_in',
  ADJUSTMENT_OUT = 'adjustment_out',
}

@Entity('inventory_transactions')

export class InventoryTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'product_id',
    type: 'uuid',
    nullable: false,
  })
  product_id: string;

  @Column({
    name: 'warehouse_id',
    type: 'uuid',
    nullable: false,
  })
  warehouse_id: string;

  @Column({
    name: 'company_id',
    type: 'uuid',
    nullable: false,
  })
  company_id: string;

  @Column({
    name: 'type',
    type: 'text',
    nullable: false,
  })
  type: InventoryTransactionType;

  @Column({
    name: 'quantity',
    type: 'decimal',
    precision: 18,
    scale: 4,
    nullable: false,
    transformer: decimalTransformer,
  })
  quantity: number;

  @Column({
    name: 'unit_cost',
    type: 'bigint',
    nullable: false,
    default: 0,
    transformer: bigintTransformer,
  })
  unit_cost: number;

  @Column({
    name: 'total_cost',
    type: 'bigint',
    nullable: true,
    generatedType: 'STORED',
    asExpression: '(quantity * unit_cost)::bigint',
    transformer: bigintTransformer,
  })
  total_cost: number;

  @Column({
    name: 'reference_type',
    type: 'text',
    nullable: true,
  })
  reference_type: string;

  @Column({
    name: 'reference_id',
    type: 'uuid',
    nullable: true,
  })
  reference_id: string;

  @Column({
    name: 'transaction_date',
    type: 'date',
    nullable: false,
    default: () => 'CURRENT_DATE',
  })
  transaction_date: Date;

  @Column({
    name: 'notes',
    type: 'text',
    nullable: true,
  })
  notes: string;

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

  @Column({
    name: 'is_enabled',
    type: 'boolean',
    default: true,
  })
  is_enabled: boolean;


}