import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { AccountType } from './account-type.entity';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';

@Entity('accounts')
export class Account {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({name:'code'})
  code: string;

  @Column({name:'name'})
  name: string;

  @Column({name:'tafzil_type_id'})
  tafzil_type_id: string; 

  @Column({ name: 'type_id' })
  type_id: string;

  @Column({ name: 'parent_id', nullable: true })
  parent_id: string;

  @Column({ nullable: true })
  level: number;

  @Column({ name: 'is_group', default: false })
  is_group: boolean;

  @Column({ name: 'currency_code', default: 'IRR' })
  currency_code: string;

  @Column({ name: 'opening_balance',  type: 'bigint',  transformer: bigintTransformer  , default: 0})
  opening_balance: number;

  @Column({ name: 'current_balance',  type: 'bigint',   transformer: bigintTransformer  , default: 0 })
  current_balance: number;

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
  
  @ManyToOne(() => AccountType)
  @JoinColumn({ name: 'type_id' })
  type: AccountType;

  // @ManyToOne('AccountType', 'accounts')
  // type: any;

  // @ManyToOne('Account', 'children')
  // parent: any;

  // @OneToMany('Account', 'parent')غ
  // children: any[];

  // @OneToMany('AccountSetting', 'account')
  // settings: any[];
}