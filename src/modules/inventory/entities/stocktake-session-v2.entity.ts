// src/modules/inventory/entities/stocktake-session-v2.entity.ts
//
// جلسه انبارگردانی — نسخه v2

import {
    Entity, Column, PrimaryGeneratedColumn,
    CreateDateColumn, UpdateDateColumn, OneToMany, Index,
} from 'typeorm';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';
import { StocktakeItemV2 } from './stocktake-item-v2.entity';


@Entity('stocktake_sessions_v2')
@Index(['company_id', 'status', 'is_enabled'])
@Index(['warehouse_id', 'status'])
export class StocktakeSessionV2 {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id' })
    company_id: string;

    @Column({ name: 'fiscal_period_id' })
    fiscal_period_id: string;

    @Column({ name: 'session_number' })
    session_number: string;

    @Column({ name: 'warehouse_id' })
    warehouse_id: string;

    @Column({ name: 'session_type', default: 'full' })
    session_type: 'full' | 'cycle' | 'spot' | 'category' | 'location';

    @Column({ default: 'simple' })
    mode: 'simple' | 'guided';

    @Column({ name: 'counting_method', default: 'guided_count' })
    counting_method: 'guided_count' | 'blind_count';

    @Column({ name: 'freeze_mode', default: 'soft' })
    freeze_mode: 'soft';

    @Column({ default: 'draft' })
    status: 'draft' | 'counting' | 'review' | 'approved' | 'applied' | 'cancelled';

    @Column({ name: 'scope_filter', type: 'jsonb', nullable: true })
    scope_filter: any;

    @Column({
        name: 'auto_reason_threshold_pct',
        type: 'decimal', precision: 5, scale: 2, default: 5.00,
        transformer: decimalTransformer,
    })
    auto_reason_threshold_pct: number;

    @Column({
        name: 'auto_reason_threshold_value',
        type: 'bigint', default: 500000,
        transformer: bigintTransformer,
    })
    auto_reason_threshold_value: number;

    @Column({ name: 'total_items', default: 0 })
    total_items: number;

    @Column({ name: 'counted_items', default: 0 })
    counted_items: number;

    @Column({ name: 'variance_items', default: 0 })
    variance_items: number;

    @Column({
        name: 'total_variance_value',
        type: 'bigint', default: 0,
        transformer: bigintTransformer,
    })
    total_variance_value: number;

    @Column({ name: 'started_at', type: 'timestamp', nullable: true })
    started_at: Date;

    @Column({ name: 'counted_at', type: 'timestamp', nullable: true })
    counted_at: Date;

    @Column({ name: 'reviewed_at', type: 'timestamp', nullable: true })
    reviewed_at: Date;

    @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
    approved_at: Date;

    @Column({ name: 'applied_at', type: 'timestamp', nullable: true })
    applied_at: Date;

    @Column({ name: 'started_by', nullable: true })
    started_by: string;

    @Column({ name: 'counted_by', nullable: true })
    counted_by: string;

    @Column({ name: 'reviewed_by', nullable: true })
    reviewed_by: string;

    @Column({ name: 'approved_by', nullable: true })
    approved_by: string;

    @Column({ name: 'applied_by', nullable: true })
    applied_by: string;

    @Column({ name: 'journal_entry_id', nullable: true })
    journal_entry_id: string;

    @Column({ nullable: true })
    notes: string;

    @Column({ name: 'is_enabled', default: true })
    is_enabled: boolean;

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;

    @Column({ name: 'created_by', nullable: true })
    created_by: string;

    @UpdateDateColumn({ name: 'updated_at' })
    updated_at: Date;

    @Column({ name: 'updated_by', nullable: true })
    updated_by: string;

    @OneToMany(() => StocktakeItemV2, (item) => item.session)
    items: StocktakeItemV2[];
}