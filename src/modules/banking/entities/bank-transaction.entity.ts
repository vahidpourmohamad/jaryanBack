import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { BankAccount } from './bank-account.entity';
import { bigintTransformer } from 'src/common/transformers/value-transformers';

@Entity('bank_transactions')
export class BankTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  
  @Column({ name: 'company_id' })
  company_id: string;
  @Column({ name: 'bank_account_id' })
  bank_account_id: string;

  @Column({ type: 'text' })
  type: string; // 'deposit', 'withdraw', 'transfer', 'fee', 'interest'

  @Column({ type: 'bigint' , transformer: bigintTransformer , default: 0  })
  amount: number;

  @Column({ type: 'date' })
  date: Date;

  @Column({ name: 'reference_type', nullable: true })
  reference_type: string;

  @Column({ name: 'reference_id', nullable: true })
  reference_id: string;

  @Column({ name: 'transaction_id', nullable: true })
  transaction_id: string;

  @Column({ nullable: true })
  description: string;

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

      @Column({ name: 'journal_entry_id' })
  journal_entry_id: string;
    @Column({ name: 'journal_item_id' })
  journal_item_id: string;
    @Column({ name: 'journal_entry_number' })
  journal_entry_number: string;
    @Column({ name: 'reference_number' })
  reference_number: string;

  // Relations
  @ManyToOne(() => BankAccount, account => account.transactions)
  @JoinColumn({ name: 'bank_account_id' })
  bankAccount: BankAccount;
}