import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { bigintTransformer } from 'src/common/transformers/value-transformers';

@Entity('payroll_seniority_v2')
export class PayrollSeniorityV2 {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id' })
    company_id: string;

    @Column({ name: 'fiscal_period_id' })
    fiscal_period_id: string;

    @Column({ name: 'years_of_service' })
    years_of_service: number;

    @Column({ name: 'daily_amount', type: 'bigint', transformer: bigintTransformer })
    daily_amount: number;

    @Column({ name: 'is_enabled', default: true })
    is_enabled: boolean;

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;

    @Column({ name: 'created_by', nullable: true })
    created_by: string;
}