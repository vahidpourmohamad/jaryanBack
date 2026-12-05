import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';
import { BankAccount } from './bank-account.entity'; // adjust path
import { bigintTransformer } from 'src/common/transformers/value-transformers';

@Entity('bank_transfers')
@Check(`"amount" > 0`)
@Check(`"status" IN ('completed', 'cancelled')`)
export class BankTransfer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  company_id: string;

  @ManyToOne(() => BankAccount)
  @JoinColumn({ name: 'from_bank_account_id' })
  fromBankAccount: BankAccount;

  @Column({ type: 'uuid' })
  from_bank_account_id: string;

  @ManyToOne(() => BankAccount)
  @JoinColumn({ name: 'to_bank_account_id' })
  toBankAccount: BankAccount;

  @Column({ type: 'uuid' })
  to_bank_account_id: string;

  @Column({ type: 'bigint',transformer: bigintTransformer , default: 0 })
  amount: number; // Use number if values fit JS safe integer; otherwise consider string + transformer


  @Column({ type: 'bigint',transformer: bigintTransformer , default: 0 })
    transfer_fee: number;
  
  @Column({ type: 'text', nullable: true })
    reference: string;

  @Column({ type: 'date' })
  transfer_date: string; // ISO date string e.g., '2026-07-26'

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'text', nullable: true })
  transfer_number?: string;

  @Column({ type: 'uuid', nullable: true })
  journal_entry_id?: string;

  @Column({ type: 'text', nullable: true })
  journal_entry_number?: string;

  @Column({ type: 'text', default: 'completed' })
  status: 'completed' | 'cancelled';

  @Column({ type: 'uuid', nullable: true })
  created_by?: string;

  @CreateDateColumn({ type: 'timestamp without time zone', default: () => 'now()' })
  created_at: Date;

  @Column({ type: 'uuid', nullable: true })
  updated_by?: string;

  @UpdateDateColumn({ type: 'timestamp without time zone', default: () => 'now()' })
  updated_at: Date;

  @Column({ type: 'boolean', default: true })
  is_enabled: boolean;

  @Column({ type: 'uuid', nullable: true })
  fiscal_period_id?: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'text', nullable: true })
  from_bank_name?: string;

  @Column({ type: 'text', nullable: true })
  to_bank_name?: string;
}