import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, IsDateString, IsNumber, IsString, IsEnum, Min, IsArray, IsNumberString } from 'class-validator';
import { Type } from 'class-transformer';

export type ExpenseType = 'expense' | 'income';
export enum ExpenseStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

export class CreateExpenseDto {
  @ApiProperty({ description: 'تاریخ سند هزینه', example: '2024-01-15' })
  @IsDateString()
  expense_date: string;

  @ApiProperty({ description: 'مبلغ کل', example: 15000000 })
 @IsNumberString()

  amount:String;

  @ApiProperty({ description: 'شماره سند حسابداری', required: false })
  @IsOptional()
  @IsString()
  journal_entry_number?: string;

  @ApiProperty({ description: 'شماره هزینه (اتوماتیک یا دستی)', required: false })
  @IsOptional()
  @IsNumber()
  expense_number?: number;

  @ApiProperty({ description: 'شرح سند', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: ExpenseStatus })
  @IsOptional()
  @IsEnum(ExpenseStatus)
  status?: ExpenseStatus;


  @ApiProperty({ description: 'آی دی سند حسابداری', required: false })
  @IsOptional()
  @IsUUID()
  journal_entry_id?: string;

  @ApiProperty({ description: 'دوره مالی', required: false })
  @IsOptional()
  @IsUUID()
  fiscal_period_id?: string;

  @ApiProperty({ description: 'نوع: هزینه یا درآمد', enum: ['expense', 'income'] })
  @IsEnum(['expense', 'income'])
  expense_type: ExpenseType;


  @ApiProperty({description: 'آیتم‌های هزینه', type: 'array', items: { type: 'object' } })
  @IsArray()
  expense_items: any[];  

  @ApiProperty({ type: 'array', items: { type: 'object' } })
  @IsArray()
  payment_items: any[];  




}

export class CreateExpenseItemDto {
  @ApiProperty({ description: 'آی دی حساب' })
  @IsUUID()
  account_id: string;

  @ApiProperty({ description: 'نام حساب' })
  @IsString()
  account_name: string;

  @ApiProperty({ description: 'کد حساب' })
  @IsString()
  account_code: string;

  @ApiProperty({ description: 'مبلغ', example: 15000000 })
 @IsNumberString()

  amount: string  ;

  @ApiProperty({ description: 'شرح آیتم', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'کد تفصیلی', required: false })
  @IsOptional()
  @IsString()
  tafzil_code?: string;

  @ApiProperty({ description: 'نوع آیتم', enum: ['expense', 'income'] })
  @IsEnum(['expense', 'income'])
  expense_type: ExpenseType;
}