import {
    Entity, Column, PrimaryGeneratedColumn,
    CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';

@Entity('payroll_settings_v2')
export class PayrollSettingsV2 {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id' })
    company_id: string;

    @Column({ name: 'fiscal_period_id' })
    fiscal_period_id: string;

    @Column({ name: 'min_daily_wage', type: 'bigint', transformer: bigintTransformer })
    min_daily_wage: number;

    @Column({ name: 'min_monthly_wage', type: 'bigint', transformer: bigintTransformer })
    min_monthly_wage: number;

    @Column({ name: 'housing_amount', type: 'bigint', transformer: bigintTransformer })
    housing_amount: number;

    @Column({ name: 'bonus_amount', type: 'bigint', transformer: bigintTransformer })
    bonus_amount: number;

    @Column({ name: 'grocery_amount', type: 'bigint', transformer: bigintTransformer })
    grocery_amount: number;

    @Column({ name: 'marriage_benefit', type: 'bigint', transformer: bigintTransformer })
    marriage_benefit: number;

    @Column({ name: 'child_benefit', type: 'bigint', transformer: bigintTransformer })
    child_benefit: number;

    @Column({ name: 'seniority_daily_base', type: 'bigint', transformer: bigintTransformer })
    seniority_daily_base: number;

    @Column({ name: 'insurance_employee_rate', type: 'decimal', precision: 5, scale: 4, transformer: decimalTransformer })
    insurance_employee_rate: number;

    @Column({ name: 'insurance_employer_rate', type: 'decimal', precision: 5, scale: 4, transformer: decimalTransformer })
    insurance_employer_rate: number;

    @Column({ name: 'unemployment_rate', type: 'decimal', precision: 5, scale: 4, transformer: decimalTransformer })
    unemployment_rate: number;

    @Column({ name: 'insurance_ceiling', type: 'bigint', transformer: bigintTransformer })
    insurance_ceiling: number;

    @Column({ name: 'overtime_rate', type: 'decimal', precision: 5, scale: 4, transformer: decimalTransformer })
    overtime_rate: number;

    @Column({ name: 'night_rate', type: 'decimal', precision: 5, scale: 4, transformer: decimalTransformer })
    night_rate: number;

    @Column({ name: 'friday_rate', type: 'decimal', precision: 5, scale: 4, transformer: decimalTransformer })
    friday_rate: number;

    @Column({ name: 'tax_enabled', default: true })
    tax_enabled: boolean;

    @Column({ name: 'tax_monthly_exemption', type: 'bigint', transformer: bigintTransformer })
    tax_monthly_exemption: number;

    @Column({ name: 'tax_rate', type: 'decimal', precision: 5, scale: 4, transformer: decimalTransformer })
    tax_rate: number;

    @Column({ name: 'weekly_hours' })
    weekly_hours: number;

    @Column({ name: 'daily_hours', type: 'decimal', precision: 5, scale: 2, transformer: decimalTransformer })
    daily_hours: number;

    @Column({ name: 'hard_job_weekly_hours' })
    hard_job_weekly_hours: number;

    @Column({ name: 'hard_job_daily_hours', type: 'decimal', precision: 5, scale: 2, transformer: decimalTransformer })
    hard_job_daily_hours: number;

    @Column({ name: 'annual_leave_days' })
    annual_leave_days: number;

    @Column({ name: 'eidi_min_months', type: 'decimal', precision: 5, scale: 2, transformer: decimalTransformer })
    eidi_min_months: number;

    @Column({ name: 'eidi_max_months', type: 'decimal', precision: 5, scale: 2, transformer: decimalTransformer })
    eidi_max_months: number;

    @Column({ name: 'is_enabled', default: true })
    is_enabled: boolean;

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
}