import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  UpdateDateColumn,
  ManyToOne,
  JoinColumn 
} from 'typeorm';

import { Expense } from './expense.entity';

import { Account } from '../../accounting/entities/account.entity';

import { Company } from '../../companies/company.entity';

import { FiscalPeriod } from '../../accounting/entities/fiscal-period.entity';
import { bigintTransformer } from 'src/common/transformers/value-transformers';

export type ItemType = 'expense' | 'income';


@Entity('expense_items')
export class ExpenseItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'expense_id' })
  expense_id: string;

  @Column({ name: 'account_id' })
  account_id: string;

  @Column({ name: 'account_name', type: 'text' })
  account_name: string;

  @Column({ name: 'account_code', type: 'text' })
  account_code: string;

  @Column({ 
    name: 'amount', 
    type: 'bigint', 
    transformer: bigintTransformer,
    default: 0 
  })
  amount: number;

  @Column({ 
    name: 'expense_type', 
    type: 'text', 
    nullable: true 
  })
  expense_type: ItemType; // 'expense' or 'income'

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ 
    name: 'tafzil_code', 
    type: 'varchar', 
    length: 20, 
    nullable: true 
  })
  tafzil_code: string;

  @Column({ name: 'fisical_period_id', nullable: true })
  fisical_period_id: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @Column({ name: 'created_by' })
  created_by: string;

  @UpdateDateColumn({ name: 'updated_at', nullable: true })
  updated_at: Date;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string;

  @Column({ name: 'is_enabled', default: true })
  is_enabled: boolean;



  // Relations
  @ManyToOne(() => Expense, (item) => item.expenseItems)
  @JoinColumn({ name: 'expense_id' })
  expense: Expense;

  @ManyToOne('Company')
  @JoinColumn({ name: 'company_id' })
  company: any;

  @ManyToOne('Account')
  @JoinColumn({ name: 'account_id' })
  account: any;

  @ManyToOne('FiscalPeriod')
  @JoinColumn({ name: 'fisical_period_id' })
  fiscalPeriod: any;
}