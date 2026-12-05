import { IsString, IsUUID, IsOptional, IsEnum, IsDateString, MaxLength, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export enum ChequeOperationType {
  CLEAR = 'clear',      // پاس شدن
  RETURN = 'return',    // عودت
  BOUNCE = 'bounce',    // برگشت شده
}

export enum ChequeStatus {
  ISSUED = 'issued',       // صادر شده
  RECEIVED = 'received',   // دریافت شده
  TRANSFERRED = 'transferred', // ظهرنویسی شده
  CLEARED = 'cleared',     // پاس شده
  BOUNCED = 'bounced',     // برگشت خورده
  CANCELLED = 'cancelled', // ابطال شده
  PENDING = 'pending',     // در انتظار
  RETURNED = 'returned',   // عودت داده شده
}

// src/modules/banking/dto/cheque-operation.dto.ts


export class ChequeOperationDto {
    @ApiProperty({ description: 'شناسه چک' })
    @IsUUID()
    cheque_id: string;

    @ApiProperty({ enum: ChequeOperationType, description: 'نوع عملیات' })
    @IsEnum(ChequeOperationType)
    operation_type: ChequeOperationType;

    @ApiPropertyOptional({ description: 'شناسه حساب بانکی (برای عملیات پاس شدن الزامی است)' })
    @IsOptional()
    @IsUUID()
    bank_account_id?: string;

    @ApiPropertyOptional({ description: 'تاریخ پاس شدن چک (فقط برای عملیات clear، در صورت عدم ارسال، تاریخ جاری استفاده می‌شود)' })
    @IsOptional()
    @IsDateString()
    clear_date?: string;

    @ApiPropertyOptional({ description: 'توضیحات (دلیل عودت یا برگشت)' })
    @IsOptional()
    @IsString()
    description?: string;
}
export class CreateChequeDto {
  @ApiProperty({ description: 'شناسه شرکت' })
  @IsUUID()
  company_id: string;

  @ApiPropertyOptional({ description: 'شماره چک' })
  @IsOptional()
  @IsString()
  cheque_number?: string;

  @ApiPropertyOptional({ description: 'شماره صیاد (۱۶ رقم)' })
  @IsOptional()
  @IsString()
  @MaxLength(16)
  sayyad_number?: string;

  @ApiPropertyOptional({ description: 'نام بانک' })
  @IsOptional()
  @IsString()
  bank_name?: string;

  @ApiPropertyOptional({ description: 'شناسه حساب بانکی' })
  @IsOptional()
  @IsUUID()
  bank_account_id?: string;

  @ApiProperty({ description: 'مبلغ' })
  amount: number;

  @ApiPropertyOptional({ description: 'تاریخ صدور' })
  @IsOptional()
  @IsDateString()
  issue_date?: string;

  @ApiPropertyOptional({ description: 'تاریخ سررسید' })
  @IsOptional()
  @IsDateString()
  due_date?: string;

  @ApiPropertyOptional({ description: 'شناسه دهنده چک' })
  @IsOptional()
  @IsUUID()
  payer_id?: string;

  @ApiPropertyOptional({ description: 'نام دهنده چک' })
  @IsOptional()
  @IsString()
  payer_name?: string;

  @ApiPropertyOptional({ description: 'کد ملی دهنده چک' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  payer_national_id?: string;

  @ApiPropertyOptional({ description: 'شناسه گیرنده چک' })
  @IsOptional()
  @IsUUID()
  receiver_id?: string;

  @ApiPropertyOptional({ description: 'نام گیرنده چک' })
  @IsOptional()
  @IsString()
  receiver_name?: string;

  @ApiPropertyOptional({ description: 'کد ملی گیرنده چک' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  receiver_national_id?: string;

  @ApiProperty({ enum: ChequeStatus, description: 'وضعیت چک' })
  @IsEnum(ChequeStatus)
  status: ChequeStatus;

  @ApiPropertyOptional({ description: 'نوع مرجع' })
  @IsOptional()
  @IsString()
  reference_type?: string;

  @ApiPropertyOptional({ description: 'شناسه مرجع' })
  @IsOptional()
  @IsUUID()
  reference_id?: string;

  @ApiPropertyOptional({ description: 'توضیحات' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateChequeDto extends PartialType(CreateChequeDto) {}

export class ChequeFiltersDto {
  @ApiPropertyOptional({ description: 'شناسه شرکت' })
  @IsOptional()
  @IsUUID()
  company_id?: string;

  @ApiPropertyOptional({ enum: ChequeStatus, description: 'وضعیت چک' })
  @IsOptional()
  @IsEnum(ChequeStatus)
  status?: ChequeStatus;

  @ApiPropertyOptional({ description: 'شماره چک' })
  @IsOptional()
  @IsString()
  cheque_number?: string;

  @ApiPropertyOptional({ description: 'شماره صیاد' })
  @IsOptional()
  @IsString()
  sayyad_number?: string;

  @ApiPropertyOptional({ description: 'شناسه دهنده چک' })
  @IsOptional()
  @IsUUID()
  payer_id?: string;

  @ApiPropertyOptional({ description: 'شناسه گیرنده چک' })
  @IsOptional()
  @IsUUID()
  receiver_id?: string;

  @ApiPropertyOptional({ description: 'شناسه حساب بانکی' })
  @IsOptional()
  @IsUUID()
  bank_account_id?: string;

  @ApiPropertyOptional({ description: 'تاریخ شروع سررسید' })
  @IsOptional()
  @IsDateString()
  due_date_from?: string;

  @ApiPropertyOptional({ description: 'تاریخ پایان سررسید' })
  @IsOptional()
  @IsDateString()
  due_date_to?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;
}