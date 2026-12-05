// src/modules/accounting/entities/journal-item.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { JournalEntry } from './journal-entry.entity';
import { bigintTransformer } from 'src/common/transformers/value-transformers';

@Entity('journal_items')
export class JournalItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'journal_entry_id' })
  journal_entry_id: string;

  @Column({ name: 'account_id' })
  account_id: string;

  @Column({ name: 'party_id', nullable: true })
  party_id: string;

  @Column({ name: 'tafzil_id', nullable: true })
  tafzil_id: string;
  @Column({ name: 'company_id' })
  company_id: string;

  @Column({  type: 'bigint',  transformer: bigintTransformer , default: 0})
  debit: number;

  @Column({ type: 'bigint',  transformer: bigintTransformer , default: 0 })
  credit: number;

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

  // فیلدهای کمکی (در دیتابیس وجود دارند)
  @Column({ name: 'account_name', nullable: true })
  account_name: string;

  @Column({ name: 'tafzil_name', nullable: true })
  tafzil_name: string;
  
  @Column({ name: 'tafzil_code', nullable: true })
  tafzil_code: string;
  
  @Column({ name: 'account_code', nullable: true })
  account_code: string;

  @Column({ name: 'journal_description', nullable: true })
  journal_description: string;

  @Column({ name: 'fiscal_period_id', nullable: true })
  fiscal_period_id: string;

  // =====================================================
  // روابط
  // =====================================================
  
  @ManyToOne(() => JournalEntry, (entry) => entry.items)
  @JoinColumn({ name: 'journal_entry_id' })
  journalEntry: JournalEntry;

  @ManyToOne('Account', { nullable: true })
  @JoinColumn({ name: 'account_id' })
  account: any;

  @ManyToOne('Party', { nullable: true })
  @JoinColumn({ name: 'party_id' })
  party: any;

  @ManyToOne('Tafzil', { nullable: true })
  @JoinColumn({ name: 'tafzil_id' })
  tafzil: any;
}