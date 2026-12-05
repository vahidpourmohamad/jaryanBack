import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Party } from './party.entity';

@Entity('party_bank_accounts')
export class PartyBankAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'party_id' })
  party_id: string;

  @Column({ name: 'bank_name', nullable: true })
  bank_name: string;

  @Column({ nullable: true })
  iban: string;

  @Column({ name: 'account_number', nullable: true })
  account_number: string;

  @Column({ name: 'card_number', nullable: true })
  card_number: string;

  @Column({ name: 'account_holder_name', nullable: true })
  account_holder_name: string;

  @Column({ name: 'is_default', default: false })
  is_default: boolean;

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

  @ManyToOne(() => Party, party => party.bankAccounts)
  @JoinColumn({ name: 'party_id' })
  party: Party;
}