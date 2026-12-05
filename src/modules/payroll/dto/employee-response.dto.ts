// src/modules/employee/dto/employee-response.dto.ts
import { Expose } from 'class-transformer';

export class EmployeeResponseDto {
  @Expose() id: string;
  @Expose() company_id: string;
  @Expose() party_id: string;
  @Expose() personnel_code: string;
  @Expose() first_name: string;
  @Expose() last_name: string;
  @Expose() national_id: string;
  @Expose() birth_date: Date;
  @Expose() gender: string;
  @Expose() marital_status: string;
  @Expose() children_count: number;
  @Expose() employment_date: Date;
  @Expose() contract_type: string;
  @Expose() job_title: string;
  @Expose() department: string;
  @Expose() daily_work_hours: number;
  @Expose() insurance_number: string;
  @Expose() bank_name: string;
  @Expose() bank_account_number: string;
  @Expose() sheba_number: string;
  @Expose() is_active: boolean;
  @Expose() created_at: Date;
}