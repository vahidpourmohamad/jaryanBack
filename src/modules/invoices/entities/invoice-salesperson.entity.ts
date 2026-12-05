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
import { Party } from '../../parties/entities/party.entity';
import { User } from '../../users/user.entity';

import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';
import { FiscalPeriod } from 'src/modules/accounting/entities/fiscal-period.entity';

@Entity('invoice_salespersons')
export class InvoiceSalesperson {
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

  @Column({ type: 'uuid' })
  party_id: string;

  @ManyToOne(() => Party)
  @JoinColumn({ name: 'party_id' })
  party: Party;

  @Column({ type: 'bigint', transformer: bigintTransformer })
  commission_amount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, transformer: decimalTransformer, nullable: true })
  commission_percent: number;

  @Column({ type: 'text', nullable: true })
  description: string;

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