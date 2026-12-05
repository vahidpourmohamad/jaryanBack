import { bigintTransformer } from 'src/common/transformers/value-transformers';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity('cheques')
export class Cheque {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'cheque_number', nullable: true })
  cheque_number: string;

  @Column({ name: 'sayyad_number', length: 16, nullable: true })
  sayyad_number: string;

  @Column({ name: 'bank_name', nullable: true })
  bank_name: string;

  @Column({ name: 'bank_account_id', nullable: true })
  bank_account_id: string;

  @Column({ type: 'bigint' , transformer: bigintTransformer , default: 0})
  amount: string;

  @Column({ name: 'journal_entry_id' })
  journal_entry_id: string;
  @Column({ name: 'journal_item_id' })
  journal_item_id: string;
  @Column({ name: 'journal_entry_number' })
  journal_entry_number: string;
  @Column({ name: 'payment_item_id' })
  payment_item_id: string;
  @Column({ name: 'payment_number' })
  payment_number: string;

  @Column({ name: 'issue_date', type: 'date', nullable: true })
  issue_date: Date;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  due_date: Date;

  @Column({ name: 'payer_id', nullable: true })
  payer_id: string;

  @Column({ name: 'payer_name', nullable: true })
  payer_name: string;

  @Column({ name: 'payer_national_id', length: 10, nullable: true })
  payer_national_id: string;

  @Column({ name: 'receiver_id', nullable: true })
  receiver_id: string;

  @Column({ name: 'receiver_name', nullable: true })
  receiver_name: string;

  @Column({ name: 'receiver_national_id', length: 10, nullable: true })
  receiver_national_id: string;

  @Column({ type: 'text' })
  status: string; // 'issued', 'received', 'transferred', 'cleared', 'bounced', 'cancelled', 'pending', 'partial', 'used'

  @Column({ name: 'reference_type', nullable: true })
  reference_type: string;

  @Column({ name: 'reference_id', nullable: true })
  reference_id: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @CreateDateColumn({ name: 'cleared_date' })
  cleared_date: Date;
  @CreateDateColumn({ name: 'returned_date' })
  returned_date: Date;
  @CreateDateColumn({ name: 'bounced_date' })
  bounced_date: Date;

  @Column({ name: 'cleared_bank_account_id', nullable: true })
  cleared_bank_account_id: string;

  @Column({ name: 'created_by', nullable: true })
  created_by: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string;

  @Column({ nullable: true })
  notes: string;

  @Column({ name: 'is_enabled', default: true })
  is_enabled: boolean;

  // Relations
  @ManyToOne('BankAccount')
  @JoinColumn({ name: 'bank_account_id' })
  bankAccount: any;

  @ManyToOne('Party')
  @JoinColumn({ name: 'payer_id' })
  payer: any;

  @ManyToOne('Party')
  @JoinColumn({ name: 'receiver_id' })
  receiver: any;
}
