import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Payment } from './payment.entity';
import { bigintTransformer } from 'src/common/transformers/value-transformers';

@Entity('payment_items')
export class PaymentItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'payment_id' })
  payment_id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ type: 'text' })
  type: string; // 'bank_transaction', 'new_cheque', 'use_cheque', 'third_party'

  @Column({  type: 'bigint',  transformer: bigintTransformer , default: 0 })
  amount: string;

  @Column({ type: 'date' })
  date: Date;

  @Column({ nullable: true })
  description: string;

  // Bank Transaction fieldsQ
  @Column({ name: 'bank_account_id', nullable: true })
  bank_account_id: string;

  @Column({ name: 'bank_transaction_id', nullable: true })
  bank_transaction_id: string;

  @Column({ name: 'bank_name', nullable: true })
  bank_name: string;

  @Column({ name: 'transaction_id', nullable: true })
  transaction_id: string;

  @Column({ name: 'transaction_fee',  type: 'bigint',  transformer: bigintTransformer , default: 0})
  transaction_fee: string;

  // New Cheque fields
  @Column({ name: 'new_cheque_id', nullable: true })
  new_cheque_id: string;

  @Column({ name: 'new_cheque_number', nullable: true })
  new_cheque_number: string;

  @Column({ name: 'new_cheque_sayyad_number', length: 16, nullable: true })
  new_cheque_sayyad_number: string;

  @Column({ name: 'new_cheque_bank_name', nullable: true })
  new_cheque_bank_name: string;

  @Column({ name: 'new_cheque_bank_account_id', nullable: true })
  new_cheque_bank_account_id: string;

  @Column({ name: 'new_cheque_due_date', type: 'date', nullable: true })
  new_cheque_due_date: Date;

  @Column({ name: 'new_cheque_payer_name', nullable: true })
  new_cheque_payer_name: string;

  @Column({ name: 'new_cheque_payer_national_id', length: 10, nullable: true })
  new_cheque_payer_national_id: string;

  @Column({ name: 'new_cheque_receiver_name', nullable: true })
  new_cheque_receiver_name: string;

  @Column({ name: 'new_cheque_receiver_national_id', length: 10, nullable: true })
  new_cheque_receiver_national_id: string;

  // Use Cheque fields
  @Column({ name: 'existing_cheque_id', nullable: true })
  existing_cheque_id: string;

  @Column({ name: 'existing_cheque_number', nullable: true })
  existing_cheque_number: string;

  // Third Party fields
  @Column({ name: 'third_party_id', nullable: true })
  third_party_id: string;

  @Column({ name: 'third_party_name', nullable: true })
  third_party_name: string;

  // Status
  @Column({ name: 'is_completed', default: false })
  is_completed: boolean;

  @Column({ name: 'completed_at', nullable: true })
  completed_at: Date;

  @Column({ name: 'error_message', nullable: true })
  error_message: string;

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

  // Relations
  @ManyToOne(() => Payment, payment => payment.items)
  @JoinColumn({ name: 'payment_id' })
  payment: Payment;

  @ManyToOne('BankAccount')
  @JoinColumn({ name: 'bank_account_id' })
  bankAccount: any;

  @ManyToOne('BankTransaction')
  @JoinColumn({ name: 'bank_transaction_id' })
  bankTransaction: any;

  @ManyToOne('Cheque')
  @JoinColumn({ name: 'new_cheque_id' })
  newCheque: any;

  @ManyToOne('Cheque')
  @JoinColumn({ name: 'existing_cheque_id' })
  existingCheque: any;

  @ManyToOne('Party')
  @JoinColumn({ name: 'third_party_id' })
  thirdParty: any;
}