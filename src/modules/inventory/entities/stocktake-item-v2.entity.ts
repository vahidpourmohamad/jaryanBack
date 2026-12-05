// src/modules/inventory/entities/stocktake-item-v2.entity.ts
//
// قلم جلسه انبارگردانی — نسخه v2

import {
    Entity, Column, PrimaryGeneratedColumn,
    CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';
import { StocktakeSessionV2 } from './stocktake-session-v2.entity';

@Entity('stocktake_items_v2')
@Index(['session_id', 'status'])
export class StocktakeItemV2 {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id' })
    company_id: string;

    @Column({ name: 'session_id' })
    session_id: string;

    @Column({ name: 'product_id' })
    product_id: string;

    @Column({ name: 'warehouse_id' })
    warehouse_id: string;

    @Column({ nullable: true })
    location: string;

    @Column({
        name: 'snapshot_quantity',
        type: 'decimal', precision: 18, scale: 4, default: 0,
        transformer: decimalTransformer,
    })
    snapshot_quantity: number;

    @Column({
        name: 'snapshot_unit_cost',
        type: 'bigint', default: 0,
        transformer: bigintTransformer,
    })
    snapshot_unit_cost: number;

    @Column({
        name: 'counted_quantity',
        type: 'decimal', precision: 18, scale: 4, nullable: true,
        transformer: decimalTransformer,
    })
    counted_quantity: number | null;

    @Column({ name: 'counted_at', type: 'timestamp', nullable: true })
    counted_at: Date;

    @Column({ name: 'counted_by', nullable: true })
    counted_by: string;

    @Column({
        name: 'movement_in_during',
        type: 'decimal', precision: 18, scale: 4, default: 0,
        transformer: decimalTransformer,
    })
    movement_in_during: number;

    @Column({
        name: 'movement_out_during',
        type: 'decimal', precision: 18, scale: 4, default: 0,
        transformer: decimalTransformer,
    })
    movement_out_during: number;

    @Column({
        name: 'variance_quantity',
        type: 'decimal', precision: 18, scale: 4, nullable: true,
        transformer: decimalTransformer,
    })
    variance_quantity: number | null;

    @Column({
        name: 'variance_value',
        type: 'bigint', nullable: true,
        transformer: bigintTransformer,
    })
    variance_value: number | null;

    @Column({ default: 'pending' })
    status: 'pending' | 'counted' | 'recount_required';

    @Column({ name: 'reason_code', nullable: true })
    reason_code: string;

    @Column({ name: 'reason_notes', nullable: true })
    reason_notes: string;

    @Column({ name: 'applied_transaction_id', nullable: true })
    applied_transaction_id: string;

    @Column({ name: 'is_enabled', default: true })
    is_enabled: boolean;

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updated_at: Date;

    @ManyToOne(() => StocktakeSessionV2, (session) => session.items)
    @JoinColumn({ name: 'session_id' })
    session: StocktakeSessionV2;
}