import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Company } from '../../companies/company.entity';
import { Invoice } from './invoice.entity';
import { User } from '../../users/user.entity';

import { bigintTransformer } from 'src/common/transformers/value-transformers';
import { Account } from 'src/modules/accounting/entities/account.entity';
import { FiscalPeriod } from 'src/modules/accounting/entities/fiscal-period.entity';

export enum AdjustmentType {
  CHARGE = 'charge',
  DEDUCTION = 'deduction',
}

@Entity('invoice_adjustments')
export class InvoiceAdjustment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  company_id: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ type: 'uuid' })
  invoice_id: string;

  @ManyToOne(() => Invoice, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @Column({ type: 'uuid', nullable: true })
  fiscal_period_id: string;

  @ManyToOne(() => FiscalPeriod, { nullable: true })
  @JoinColumn({ name: 'fiscal_period_id' })
  fiscalPeriod: FiscalPeriod;

  @Column({
    type: 'enum',
    enum: AdjustmentType,
  })
  type: AdjustmentType;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'bigint', transformer: bigintTransformer })
  amount: number;

  @Column({ type: 'uuid', nullable: true })
  account_id: string;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @Column({ type: 'uuid', nullable: true })
  created_by: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @Column({ type: 'uuid', nullable: true })
  updated_by: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by' })
  updater: User;

  @Column({ type: 'boolean', default: true })
  is_enabled: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string;
}