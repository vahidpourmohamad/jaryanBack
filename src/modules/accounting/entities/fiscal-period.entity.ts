// src/modules/accounting/entities/fiscal-period.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';

@Entity('fiscal_periods')
export class FiscalPeriod {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ nullable: true })
  name: string;

  @Column({ name: 'start_date', type: 'date' })
  start_date: Date;

  @Column({ name: 'end_date', type: 'date' })
  end_date: Date;

  @Column({ name: 'is_closed', default: false })
  is_closed: boolean;

  @Column({ name: 'closed_at', nullable: true })
  closed_at: Date;

  @Column({ name: 'closed_by', nullable: true })
  closed_by: string;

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

  // رابطه با journal_entries
  @OneToMany('JournalEntry', 'fiscalPeriod')
  journalEntries: any[];
}