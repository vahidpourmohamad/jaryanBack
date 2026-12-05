// src/modules/inventory/entities/stocktake-reason-code.entity.ts
//
// کد دلیل اختلاف انبارگردانی

import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('stocktake_reason_codes')
export class StocktakeReasonCode {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id', nullable: true })
    company_id: string;   // NULL = سراسری

    @Column()
    code: string;

    @Column()
    name: string;

    @Column({ nullable: true })
    description: string;

    @Column({ name: 'requires_notes', default: false })
    requires_notes: boolean;

    @Column({ name: 'sort_order', default: 0 })
    sort_order: number;

    @Column({ name: 'is_active', default: true })
    is_active: boolean;

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;

    @Column({ name: 'created_by', nullable: true })
    created_by: string;
}