import {
    Entity, Column, PrimaryGeneratedColumn,
    CreateDateColumn, UpdateDateColumn,
    ManyToOne, JoinColumn, OneToMany,
} from 'typeorm';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';
import { PayrollPeriodV2 } from './payroll-period-v2.entity';
import { PayrollSlipItemV2 } from './payroll-slip-item-v2.entity';
import { EmployeeDetail } from './employee-detail.entity';


@Entity('payroll_slips_v2')
export class PayrollSlipV2 {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id' })
    company_id: string;

    @Column({ name: 'period_id' })
    period_id: string;

    @Column({ name: 'employee_id' })
    employee_id: string;

    @Column({ name: 'salary_mode', default: 'legal' })
    salary_mode: string;

    // ورودیها
    @Column({ name: 'working_days', type: 'decimal', precision: 5, scale: 2, default: 0, transformer: decimalTransformer })
    working_days: number;

    @Column({ name: 'overtime_hours', type: 'decimal', precision: 7, scale: 2, default: 0, transformer: decimalTransformer })
    overtime_hours: number;

    @Column({ name: 'night_hours', type: 'decimal', precision: 7, scale: 2, default: 0, transformer: decimalTransformer })
    night_hours: number;

    @Column({ name: 'friday_hours', type: 'decimal', precision: 7, scale: 2, default: 0, transformer: decimalTransformer })
    friday_hours: number;

    @Column({ name: 'mission_days', type: 'decimal', precision: 5, scale: 2, default: 0, transformer: decimalTransformer })
    mission_days: number;

    @Column({ name: 'meeting_hours', type: 'decimal', precision: 7, scale: 2, default: 0, transformer: decimalTransformer })
    meeting_hours: number;

    @Column({ name: 'other_earnings', type: 'bigint', transformer: bigintTransformer, default: 0 })
    other_earnings: number;

    @Column({ name: 'other_deductions', type: 'bigint', transformer: bigintTransformer, default: 0 })
    other_deductions: number;

    // محاسبات
    @Column({ name: 'mazd_daily', type: 'bigint', transformer: bigintTransformer, default: 0 })
    mazd_daily: number;

    @Column({ name: 'mazd_hourly', type: 'bigint', transformer: bigintTransformer, default: 0 })
    mazd_hourly: number;

    @Column({ name: 'daily_work_hours', type: 'decimal', precision: 5, scale: 2, default: 7.33, transformer: decimalTransformer })
    daily_work_hours: number;

    @Column({ name: 'base_salary', type: 'bigint', transformer: bigintTransformer, default: 0 })
    base_salary: number;

    @Column({ name: 'seniority_amount', type: 'bigint', transformer: bigintTransformer, default: 0 })
    seniority_amount: number;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    housing: number;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    bonus: number;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    grocery: number;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    marriage: number;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    children: number;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    overtime: number;

    @Column({ name: 'night_work', type: 'bigint', transformer: bigintTransformer, default: 0 })
    night_work: number;

    @Column({ name: 'friday_work', type: 'bigint', transformer: bigintTransformer, default: 0 })
    friday_work: number;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    mission: number;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    meeting: number;

    // جمعها
    @Column({ name: 'total_earnings', type: 'bigint', transformer: bigintTransformer, default: 0 })
    total_earnings: number;

    @Column({ name: 'insurable_income', type: 'bigint', transformer: bigintTransformer, default: 0 })
    insurable_income: number;

    @Column({ name: 'taxable_income', type: 'bigint', transformer: bigintTransformer, default: 0 })
    taxable_income: number;

    @Column({ name: 'insurance_employee', type: 'bigint', transformer: bigintTransformer, default: 0 })
    insurance_employee: number;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    tax: number;

    @Column({ name: 'total_deductions', type: 'bigint', transformer: bigintTransformer, default: 0 })
    total_deductions: number;

    @Column({ name: 'net_payable', type: 'bigint', transformer: bigintTransformer, default: 0 })
    net_payable: number;

    @Column({ name: 'is_manual_override', default: false })
    is_manual_override: boolean;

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

    @Column({ name: 'is_enabled', default: true })
    is_enabled: boolean;

    @ManyToOne(() => PayrollPeriodV2, (period) => period.slips)
    @JoinColumn({ name: 'period_id' })
    period: PayrollPeriodV2;

    @ManyToOne(() => EmployeeDetail)
    @JoinColumn({ name: 'employee_id' })
    employee: EmployeeDetail;
       @Column({ name: 'insurance_enabled', default: true })
    insurance_enabled: boolean;
    @OneToMany(() => PayrollSlipItemV2, (item) => item.slip)
    items: PayrollSlipItemV2[];
}