import {
    Entity, Column, PrimaryGeneratedColumn,
    CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
import { bigintTransformer } from 'src/common/transformers/value-transformers';
import { PayrollSlipV2 } from './payroll-slip-v2.entity';

@Entity('payroll_periods_v2')
export class PayrollPeriodV2 {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id' })
    company_id: string;

    @Column({ name: 'fiscal_period_id' })
    fiscal_period_id: string;

    @Column({ name: 'period_year' })
    period_year: number;

    @Column({ name: 'period_month' })
    period_month: number;

    @Column({ name: 'batch_name', nullable: true })
    batch_name: string;

    @Column({ default: 'draft' })
    status: string;

    @Column({ name: 'journal_entry_id', nullable: true })
    journal_entry_id: string;

    @Column({ name: 'total_employees', default: 0 })
    total_employees: number;

    @Column({ name: 'total_earnings', type: 'bigint', transformer: bigintTransformer, default: 0 })
    total_earnings: number;

    @Column({ name: 'total_deductions', type: 'bigint', transformer: bigintTransformer, default: 0 })
    total_deductions: number;

    @Column({ name: 'total_net_payable', type: 'bigint', transformer: bigintTransformer, default: 0 })
    total_net_payable: number;

    @Column({ name: 'calculated_at', type: 'timestamp', nullable: true })
    calculated_at: Date;

    @Column({ name: 'calculated_by', nullable: true })
    calculated_by: string;

    @Column({ name: 'finalized_at', type: 'timestamp', nullable: true })
    finalized_at: Date;

    @Column({ name: 'finalized_by', nullable: true })
    finalized_by: string;

    @Column({ name: 'is_enabled', default: true })
    is_enabled: boolean;
 
       @Column({ name: 'insurance_enabled', default: true })
    insurance_enabled: boolean;
    @Column({ nullable: true })
    notes: string;

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;

    @Column({ name: 'created_by', nullable: true })
    created_by: string;

    @UpdateDateColumn({ name: 'updated_at' })
    updated_at: Date;

    @Column({ name: 'updated_by', nullable: true })
    updated_by: string;

    @OneToMany(() => PayrollSlipV2, (slip) => slip.period)
    slips: PayrollSlipV2[];
}