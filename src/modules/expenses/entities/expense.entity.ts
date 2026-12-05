import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn 
} from 'typeorm';
import { Company } from '../../companies/company.entity';
import { ExpenseItem } from './expense-items.entity';
import { FiscalPeriod } from '../../accounting/entities/fiscal-period.entity';
import { PaymentItem } from 'src/modules/payments/entities/payment-item.entity';
import { bigintTransformer } from 'src/common/transformers/value-transformers';

export type ExpenseType = 'expense' | 'income';

@Entity('expenses')
export class Expense {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true })
  company_id: string;

  @Column({ name: 'expense_date', type: 'date', nullable: true })
  expense_date: Date;

  @Column({ type: 'bigint',  transformer: bigintTransformer , default: 0})
  amount: string;

  
  @Column({ type: 'text', default: 'pending' })
  status: string; 
  
  // 'pending', 'completed', 'cancelled', 'failed'
  @Column({ name: 'journal_entry_number', type: 'text', nullable: true })
  journal_entry_number: string;

  @Column({ name: 'expense_number', type: 'bigint',  transformer: bigintTransformer , default: 0 ,nullable: true })
  expense_number: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'journal_entry_id', type: 'uuid', nullable: true })
  journal_entry_id: string;

  @Column({ name: 'fiscal_period_id', type: 'uuid', nullable: true })
  fiscal_period_id: string;

  @Column({ 
    type: 'text', 
    nullable: true,name: 'expense_type'
  })
  expense_type: ExpenseType;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @Column({ name: 'created_by', type: 'uuid' })
  created_by: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updated_by: string;

  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  is_enabled: boolean;

  // ==================== Relations ====================
  
  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @OneToMany(() => ExpenseItem, (item) => item.expense)
  expenseItems: ExpenseItem[];

   @OneToMany(() => PaymentItem, (item) => item.id)
  paymentItems: PaymentItem[];

  @ManyToOne(() => FiscalPeriod)
  @JoinColumn({ name: 'fiscal_period_id' })
  fiscalPeriod: FiscalPeriod;
}