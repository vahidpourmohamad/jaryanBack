import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';

@Entity('accruals')
export class Accrual {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ type: 'text' })
  type: string;

  @Column({ name: 'reference_type', nullable: true })
  reference_type: string;

  @Column({ name: 'reference_id', nullable: true })
  reference_id: string;

  @Column({  type: 'bigint',  transformer: bigintTransformer , default: 0 })
  total_amount: number;

  @Column({ type: 'bigint',  transformer: bigintTransformer , default: 0 })
  recognized_amount: number;

  @Column({ type: 'bigint',  transformer: bigintTransformer , default: 0, nullable: true })
  remaining_amount: number;

  @Column({ name: 'start_date', type: 'date' })
  start_date: Date;

  @Column({ name: 'end_date', type: 'date' })
  end_date: Date;

  @Column({ name: 'account_id' })
  account_id: string;

  @Column({ name: 'offset_account_id' })
  offset_account_id: string;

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

  @OneToMany('AccrualSchedule', 'accrual')
  schedules: any[];
}