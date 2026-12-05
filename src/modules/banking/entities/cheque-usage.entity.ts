import { bigintTransformer } from 'src/common/transformers/value-transformers';
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';

@Entity('cheque_usages')
export class ChequeUsage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'cheque_id' })
  cheque_id: string;

  @Column({ name: 'payment_item_id' })
  payment_item_id: string;

  @Column({ type: 'bigint' , transformer: bigintTransformer , default: 0})
  amount: number;

  @Column({ name: 'used_at', type: 'timestamp', default: () => 'now()' })
  used_at: Date;

  @Column({ name: 'created_by', nullable: true })
  created_by: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  // Relations
  @ManyToOne('Cheque')
  @JoinColumn({ name: 'cheque_id' })
  cheque: any;

  @ManyToOne('PaymentItem')
  @JoinColumn({ name: 'payment_item_id' })
  paymentItem: any;

  @ManyToOne('User')
  @JoinColumn({ name: 'created_by' })
  createdBy: any;
}