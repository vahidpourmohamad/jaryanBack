// src/modules/payroll/entities/employee-payroll-setting.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { EmployeeDetail } from './employee-detail.entity';
import { decimalTransformer } from 'src/common/transformers/value-transformers';


@Entity('employee_payroll_settings')
export class EmployeePayrollSetting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'employee_id' })
  employee_id: string;

  @Column({ name: 'item_code' })
  item_code: string;

  @Column({ name: 'base_value', type: 'decimal', precision: 18, scale: 2, default: 0,transformer: decimalTransformer, })
  base_value: number;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @ManyToOne(() => EmployeeDetail)
  @JoinColumn({ name: 'employee_id' })
  employee: EmployeeDetail;
}