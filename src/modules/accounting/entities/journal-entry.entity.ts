// src/modules/accounting/entities/journal-entry.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { FiscalPeriod } from './fiscal-period.entity';
import { JournalItem } from './journal-item.entity';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';

@Entity('journal_entries')
export class JournalEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ name: 'fiscal_period_id', nullable: true })
  fiscal_period_id: string;

  @Column({ name: 'entry_number', nullable: true })
  entry_number: string;

  @Column({ type: 'date' })
  date: Date;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'text' })
  status: string;

  @Column({ type: 'bigint',  transformer: bigintTransformer , default: 0, nullable: true })
  amount: number;

  @Column({ name: 'created_by', nullable: true })
  created_by: string;

  @Column({ name: 'posted_by', nullable: true })
  posted_by: string;

  @Column({ name: 'posted_at', nullable: true })
  posted_at: Date;

  @Column({ name: 'reference_type', nullable: true })
  reference_type: string;

  @Column({ name: 'reference_id', nullable: true })
  reference_id: string;

  @Column({ name: 'reversed_entry_id', nullable: true })
  reversed_entry_id: string;

  @Column({ name: 'is_reversal', default: false })
  is_reversal: boolean;

  @Column({ name: 'source_type', default: 'manual' })
  source_type: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string;

  @Column({ name: 'is_enabled', default: true })
  is_enabled: boolean;

  @Column({ nullable: true })
  notes: string;

  // =====================================================
  // روابط
  // =====================================================
  
  @ManyToOne(() => FiscalPeriod, { nullable: true })
  @JoinColumn({ name: 'fiscal_period_id' })
  fiscalPeriod: FiscalPeriod;

  @OneToMany(() => JournalItem, (item) => item.journalEntry)
  items: JournalItem[];

  @ManyToOne(() => JournalEntry, { nullable: true })
  @JoinColumn({ name: 'reversed_entry_id' })
  reversedEntry: JournalEntry;

  @OneToMany(() => JournalEntry, (entry) => entry.reversedEntry)
  reversalOf: JournalEntry[];
}