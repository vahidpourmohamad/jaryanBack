import { bigintTransformer } from 'src/common/transformers/value-transformers';
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'party_id' })
  party_id: string;

  @Column({ type: 'text' })
  type: string; // 'receipt', 'payment'

  @Column({  type: 'bigint',  transformer: bigintTransformer , default: 0})
  amount: number;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'text', default: 'pending' })
  status: string; // 'pending', 'completed', 'cancelled', 'failed'

  @Column({ name: 'reference_number', nullable: true })
  reference_number: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  notes: string;

  @Column({ name: 'journal_entry_id', nullable: true })
  journal_entry_id: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @Column({ name: 'created_by', nullable: true })
  created_by: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string;

  @Column({ name: 'is_enabled', default: true })
  is_enabled: boolean;
  @Column({ name: 'payment_no', nullable: true })
  payment_no: string;
  
  @Column({ name: 'journal_entry_number', nullable: true })
  journal_entry_number: string;

  // Relations
  @ManyToOne('Party')
  @JoinColumn({ name: 'party_id' })
  party: any;

  @ManyToOne('User')
  @JoinColumn({ name: 'created_by' })
  createdBy: any;

  @OneToMany('PaymentItem', 'payment')
  items: any[];
}