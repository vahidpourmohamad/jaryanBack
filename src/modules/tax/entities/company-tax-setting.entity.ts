// src/modules/tax/entities/company-tax-setting.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Company } from '../../companies/company.entity';

@Entity('company_tax_settings')
export class CompanyTaxSetting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'uuid' })
  company_id: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'tax_memory_id', length: 6 })
  tax_memory_id: string;

  @Column({ name: 'private_key_pem', type: 'text' })
  private_key_pem: string;

  @Column({ name: 'certificate_pem', type: 'text' })
  certificate_pem: string;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}