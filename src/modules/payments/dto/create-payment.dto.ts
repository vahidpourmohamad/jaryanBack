// src/modules/payments/dto/create-payment.dto.ts

import { IsString, IsOptional, IsUUID, IsNumber, Min, IsDateString, IsEnum, IsPositive, IsArray, IsNumberString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum PaymentType {
  RECEIPT = 'receipt',
  PAYMENT = 'payment',
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

export enum PaymentItemType {
  BANK_TRANSACTION = 'bank_transaction',
  NEW_CHEQUE = 'new_cheque',
  USE_CHEQUE = 'use_cheque',
  THIRD_PARTY = 'third_party',
}

// ==================== کلاس پایه ====================
class ItemDto {
  @ApiProperty({ enum: PaymentItemType })
  @IsEnum(PaymentItemType)
  type: PaymentItemType;

  @ApiProperty()
  @IsNumberString()
  amount: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  bank_account_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transaction_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  transaction_fee?: string;
   @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  new_cheque_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  new_cheque_sayyad_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  new_cheque_bank_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  new_cheque_due_date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  new_cheque_payer_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  new_cheque_receiver_name?: string;
    @ApiProperty()
  @IsUUID()
  existing_cheque_id: string;
    @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  third_party_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  third_party_name?: string;
}


// ==================== DTO اصلی ====================
export class CreatePaymentDto {
  @ApiProperty()
  @IsUUID()
  party_id: string;

  @ApiProperty({ enum: PaymentType })
  @IsEnum(PaymentType)
  type: PaymentType;

  @ApiProperty()
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty()
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: 'array', items: { type: 'object' } })
  @IsArray()
  items: any[];  // ✅ استفاده از any برای ساده‌ترین راه‌حل
}