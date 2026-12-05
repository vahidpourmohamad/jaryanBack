// src/modules/employee/entities/employee-document.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { EmployeeDetail } from './employee-detail.entity';

@Entity('employee_documents')
export class EmployeeDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'employee_id' })
  employee_id: string;

  @Column({ name: 'document_type' })
  document_type: string; // 'photo','national_card','employment_form','contract','other'

  @Column({ name: 'file_path' })
  file_path: string;

  @Column({ name: 'file_name', nullable: true })
  file_name: string;

  @Column({ name: 'description', nullable: true })
  description: string;

  @CreateDateColumn({ name: 'uploaded_at' })
  uploaded_at: Date;

  @ManyToOne(() => EmployeeDetail, (emp) => emp.documents)
  @JoinColumn({ name: 'employee_id' })
  employee: EmployeeDetail;
}