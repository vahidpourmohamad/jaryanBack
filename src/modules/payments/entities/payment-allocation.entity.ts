import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Payment } from './payment.entity';
import { PaymentItem } from './payment-item.entity';
import { bigintTransformer } from 'src/common/transformers/value-transformers';

@Entity('payment_allocations')
export class PaymentAllocation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'payment_id' })
  payment_id: string;

  @Column({ name: 'payment_item_id', nullable: true })
  payment_item_id: string;

  @Column({ name: 'reference_type' })
  reference_type: string; // 'sales_invoice', 'purchase_invoice', 'expense', 'other'

  @Column({ name: 'reference_id' })
  reference_id: string;

  @Column({ type: 'bigint',  transformer: bigintTransformer , default: 0 })
  amount: number;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @Column({ name: 'created_by', nullable: true })
  created_by: string;

  // // Relations
  // @ManyToOne(() => Payment, payment => payment.allocations)
  // @JoinColumn({ name: 'payment_id' })
  // payment: Payment;

  @ManyToOne(() => PaymentItem)
  @JoinColumn({ name: 'payment_item_id' })
  paymentItem: PaymentItem;
}