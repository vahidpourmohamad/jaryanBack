import { bigintTransformer } from 'src/common/transformers/value-transformers';
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';

@Entity('cashboxes')
export class Cashbox {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

    @Column({ name: 'tafzil_id', nullable: true })
  tafzil_id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  tafzil_code : string;
  @Column({ nullable: true })
  code: string;

  @Column({ name: 'opening_balance',  type: 'bigint' , transformer: bigintTransformer , default: 0})
  opening_balance: number;

  @Column({ name: 'current_balance', type: 'bigint' , transformer: bigintTransformer , default: 0 })
  current_balance: number;

  @Column({ name: 'cashier_id', nullable: true })
  cashier_id: string;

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

  @Column({ nullable: true })
  notes: string;

  @ManyToOne('User')
  @JoinColumn({ name: 'cashier_id' })
  cashier: any;

    @ManyToOne('Tafzil')
  @JoinColumn({ name: 'tafzil_id' })
  tafzil: any;
}