import {
    Entity, Column, PrimaryGeneratedColumn,
    CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { bigintTransformer } from 'src/common/transformers/value-transformers';
import { PayrollSlipV2 } from './payroll-slip-v2.entity';

@Entity('payroll_slip_items_v2')
export class PayrollSlipItemV2 {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id' })
    company_id: string;

    @Column({ name: 'slip_id' })
    slip_id: string;

    @Column({ name: 'item_code' })
    item_code: string;

    @Column({ name: 'item_name' })
    item_name: string;

    @Column({ name: 'item_type' })
    item_type: string;

    @Column({ type: 'bigint', transformer: bigintTransformer, default: 0 })
    amount: number;

    @Column({ name: 'display_order', default: 0 })
    display_order: number;

    @Column({ name: 'is_manual', default: false })
    is_manual: boolean;

    @Column({ nullable: true })
    notes: string;

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;

    @ManyToOne(() => PayrollSlipV2, (slip) => slip.items)
    @JoinColumn({ name: 'slip_id' })
    slip: PayrollSlipV2;
}