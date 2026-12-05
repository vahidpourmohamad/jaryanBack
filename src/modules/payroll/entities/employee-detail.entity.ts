// src/modules/employees/entities/employee-detail.entity.ts

import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
} from 'typeorm';
import { EmployeeDocument } from './employee-document.entity';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';

@Entity('employee_details')
export class EmployeeDetail {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id' })
    company_id: string;

    @Column({ name: 'party_id', nullable: true })
    party_id: string;

    @Column({ name: 'personnel_code', nullable: true })
    personnel_code: string;

    @Column({ name: 'first_name', nullable: true })
    first_name: string;

    @Column({ name: 'last_name', nullable: true })
    last_name: string;

    @Column({ name: 'national_id', nullable: true })
    national_id: string;

    @Column({ name: 'birth_date', type: 'date', nullable: true })
    birth_date: Date;

    @Column({ name: 'gender', nullable: true })
    gender: string;

    @Column({ name: 'marital_status', nullable: true })
    marital_status: string;

    @Column({
        name: 'children_count',
        default: 0,
        transformer: bigintTransformer,
    })
    children_count: number;

    @Column({ name: 'employment_date', type: 'date', nullable: true })
    employment_date: Date;

    @Column({ name: 'contract_type', nullable: true })
    contract_type: string;

    @Column({ name: 'job_title', nullable: true })
    job_title: string;

    @Column({ name: 'department', nullable: true })
    department: string;

    @Column({
        name: 'daily_work_hours',
        type: 'decimal',
        precision: 5,
        scale: 2,
        default: 7.33,
        transformer: decimalTransformer,
    })
    daily_work_hours: number;

    @Column({ name: 'insurance_number', nullable: true })
    insurance_number: string;

    @Column({ name: 'insurance_start_date', type: 'date', nullable: true })
    insurance_start_date: Date;

    @Column({ name: 'bank_name', nullable: true })
    bank_name: string;

    @Column({ name: 'bank_account_number', nullable: true })
    bank_account_number: string;

    @Column({ name: 'sheba_number', nullable: true })
    sheba_number: string;

    // ============================================================
    // ستونهای جدید v2 — برای محاسبه حقوق
    // ============================================================

    /**
     * حالت حقوق:
     * - legal: محاسبه اتوماتیک طبق قانون کار
     * - manual: حقوق توافقی خارج از قانون
     */
    @Column({
        name: 'salary_mode',
        type: 'text',
        default: 'legal',
    })
    salary_mode: 'legal' | 'manual';

    /**
     * مبلغ حقوق توافقی ماهانه (فقط برای salary_mode = 'manual')
     */
    @Column({
        name: 'agreed_salary',
        type: 'bigint',
        default: 0,
        transformer: bigintTransformer,
    })
    agreed_salary: number;

    /**
     * حقوق پایه روزانه (فقط برای salary_mode = 'legal')
     */
    @Column({
        name: 'base_daily_salary',
        type: 'bigint',
        default: 0,
        transformer: bigintTransformer,
    })
    base_daily_salary: number;

    /**
     * آیا شغل سخت و زیانآور است؟ (ساعت موظفی ۳۶ ساعت هفتگی)
     */
    @Column({ name: 'is_hard_job', type: 'boolean', default: false })
    is_hard_job: boolean;

    /**
     * نوع محاسبه:
     * - daily: محاسبه بر اساس روز کارکرد
     * - hourly: محاسبه بر اساس ساعت کارکرد
     */
    @Column({
        name: 'payment_type',
        type: 'text',
        default: 'daily',
    })
    payment_type: 'daily' | 'hourly';

    // ============================================================
    // ستونهای عمومی
    // ============================================================

    @Column({ name: 'is_active', default: true })
    is_active: boolean;

    @Column({ name: 'termination_date', type: 'date', nullable: true })
    termination_date: Date;

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;

    @Column({ name: 'created_by', nullable: true })
    created_by: string;

    @UpdateDateColumn({ name: 'updated_at' })
    updated_at: Date;

    @Column({ name: 'updated_by', nullable: true })
    updated_by: string;

    @ManyToOne('Party', { nullable: true })
    @JoinColumn({ name: 'party_id' })
    party: any;

    @OneToMany(() => EmployeeDocument, (doc) => doc.employee)
    documents: EmployeeDocument[];
}