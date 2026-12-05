import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { PartyAddress } from './party-address.entity';
import { PartyBankAccount } from './party-bank-account.entity';
import { bigintTransformer, decimalTransformer } from 'src/common/transformers/value-transformers';

@Entity('parties')
export class Party {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({ type: 'text' })
  type: string; // 'individual', 'legal'

  @Column({ name: 'first_name', nullable: true })
  first_name: string;

  @Column({ name: 'last_name', nullable: true })
  last_name: string;

  @Column({ name: 'company_name', nullable: true })
  company_name: string;

  @Column({ name: 'national_id', nullable: true })
  national_id: string;

  @Column({ name: 'economic_code', nullable: true })
  economic_code: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  mobile: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  website: string;

  @Column({ name: 'tax_id', nullable: true })
  tax_id: string;

  @Column({ name: 'vat_number', nullable: true })
  vat_number: string;

  @Column({ name: 'opening_balance', type: 'bigint',  transformer: bigintTransformer , default: 0  })
  opening_balance: number;

  @Column({ name: 'credit_limit',  type: 'bigint',  transformer: bigintTransformer , default: 0 })
  credit_limit: number;

  @Column({ name: 'payment_terms', default: 30 })
  payment_terms: number;

  @Column({ name: 'tafzil_id', nullable: true })
  tafzil_id: string;

  @Column({ nullable: true })
  tafzil_code : string;
  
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

  // Relations
  @OneToMany(() => PartyAddress, address => address.party)
  addresses: PartyAddress[];

  @OneToMany(() => PartyBankAccount, bankAccount => bankAccount.party)
  bankAccounts: PartyBankAccount[];

  @ManyToOne('Company')
  @JoinColumn({ name: 'company_id' })
  company: any;

  @ManyToOne('Tafzil')
  @JoinColumn({ name: 'tafzil_id' })
  tafzil: any;
}