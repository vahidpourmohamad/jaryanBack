// src/modules/quick-actions/dto/quick-action.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsOptional, IsString, IsNumberString, IsIn, IsDateString } from 'class-validator';

export class QuickPayrollDto {
  @ApiProperty() @IsString() employee_name: string;
  @ApiProperty() @IsNumberString() amount: string;
  @ApiPropertyOptional({ enum: ['cash', 'bank'] })
  @IsOptional() @IsIn(['cash', 'bank']) payment_type?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() bank_account_id?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() date?: string;
}

export class QuickExpenseDto {
  @ApiProperty() @IsString() preset_key: string;
  @ApiProperty() @IsNumberString() amount: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ enum: ['cash', 'bank'] })
  @IsOptional() @IsIn(['cash', 'bank']) payment_type?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() bank_account_id?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() date?: string;
}

export class CashPaymentDto {
  @ApiProperty() @IsUUID() party_id: string;
  @ApiProperty() @IsNumberString() amount: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() date?: string;
}

export class PartnerWithdrawalDto {
  @ApiProperty() @IsUUID() partner_party_id: string;
  @ApiProperty() @IsNumberString() amount: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() date?: string;
}

export class CashToBankDto {
  @ApiProperty() @IsUUID() cash_box_id: string;
  @ApiProperty() @IsUUID() bank_account_id: string;
  @ApiProperty() @IsNumberString() amount: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() date?: string;
}