import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Party } from './party.entity';

@Entity('party_addresses')
export class PartyAddress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'party_id' })
  party_id: string;

  @Column({ name: 'address_type', type: 'text' })
  address_type: string; // 'billing', 'shipping', 'legal', 'other'

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ name: 'postal_code', nullable: true })
  postal_code: string;

  @Column({ default: 'Iran' })
  country: string;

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

  @ManyToOne(() => Party, party => party.addresses)
  @JoinColumn({ name: 'party_id' })
  party: Party;
}