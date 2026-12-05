import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';

@Entity('accrual_schedules')
export class AccrualSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'accrual_id' })
  accrual_id: string;

  @Column({ name: 'recognition_date', type: 'date' })
  recognition_date: Date;

  @Column({  type: 'bigint',  transformer: bigintTransformer , default: 0 })
  amount: number;

  @Column({ name: 'is_posted', default: false })
  is_posted: boolean;

  @Column({ name: 'journal_entry_id', nullable: true })
  journal_entry_id: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @Column({ name: 'created_by', nullable: true })
  created_by: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string;

  @ManyToOne('Accrual', 'schedules')
  accrual: any;
}