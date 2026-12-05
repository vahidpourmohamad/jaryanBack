// src/modules/banking/entities/bank-account.entity.ts

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { bigintTransformer } from 'src/common/transformers/value-transformers';

/**
 * Entity حساب‌های نقدی: بانک، صندوق، تنخواه
 * با استفاده از فیلد type تفکیک می‌شوند.
 */
@Entity('bank_accounts')
export class BankAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  /**
   * نوع حساب: bank | cash | petty_cash
   * این ستون برای تفکیک انواع حساب‌های نقدی استفاده می‌شود.
   */
  @Column({ type: 'text', default: 'bank' })
  type: string;

  @Column({ name: 'bank_name', nullable: true })
  bank_name: string;

  @Column({ name: 'branch_name', nullable: true })
  branch_name: string;

  @Column({ name: 'account_number', nullable: true })
  account_number: string;

  @Column({ nullable: true })
  iban: string;

  @Column({ name: 'card_number', nullable: true })
  card_number: string;

  @Column({ name: 'account_holder_name', nullable: true })
  account_holder_name: string;

  @Column({ name: 'national_id', length: 10, nullable: true })
  national_id: string;

  @Column({ length: 15, nullable: true })
  phone: string;

  @Column({ name: 'currency_code', default: 'IRR' })
  currency_code: string;

  @Column({
    name: 'opening_balance',
    type: 'bigint',
    transformer: bigintTransformer,
    default: 0,
  })
  opening_balance: number;

  @Column({
    name: 'current_balance',
    type: 'bigint',
    transformer: bigintTransformer,
    default: 0,
  })
  current_balance: number;

  @Column({ name: 'is_default', default: false })
  is_default: boolean;

  @Column({ name: 'tafzil_id', nullable: true })
  tafzil_id: string;

  @Column({ name: 'tafzil_code', length: 20, nullable: true })
  tafzil_code: string;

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

  @Column({ nullable: true })
  notes: string;

  // روابط
  @OneToMany('BankTransaction', 'bankAccount')
  transactions: any[];

  @OneToMany('Cheque', 'bankAccount')
  cheques: any[];
}