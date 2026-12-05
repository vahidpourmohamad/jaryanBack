import { IsString, IsOptional, IsUUID, IsNumber, Min, IsEnum, IsEmail, IsPositive, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum PartyType {
  INDIVIDUAL = 'individual',
  LEGAL = 'legal',
}

export class CreatePartyDto {
  @ApiProperty({ enum: PartyType })
  @IsEnum(PartyType)
  type: PartyType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  first_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  last_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  company_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  national_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  economic_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mobile?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tax_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vat_number?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  credit_limit?: number;

  @ApiPropertyOptional({ default: 30 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  payment_terms?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  tafzil_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tafzil_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

    @ApiPropertyOptional({ description: 'مبلغ مانده اولیه' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  opening_balance?: number;

  // ================== فیلدهای جدید ==================

  /**
   * نوع مانده اولیه: 'receivable' برای طلب، 'payable' برای بدهی
   * در صورت ارسال این فیلد، opening_amount نیز الزامی است.
   */
  @ApiPropertyOptional({ enum: ['receivable', 'payable'] })
  @IsOptional()
  @IsIn(['receivable', 'payable'])
  balance_type?: string;

  /**
   * مبلغ مانده اولیه (بزرگ‌تر از صفر)
   * فقط زمانی معتبر است که balance_type مشخص شده باشد.
   */
  @ApiPropertyOptional({ description: 'مبلغ مانده اولیه' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  opening_amount?: number;

  /**
   * نوع حساب مقابل برای سند افتتاحیه: 'capital' یا 'retained_earnings'
   * در صورت وجود balance_type الزامی است.
   */
  @ApiPropertyOptional({ enum: ['capital', 'retained_earnings'] })
  @IsOptional()
  @IsIn(['capital', 'retained_earnings'])
  contra_type?: string;

  /**
   * دوره مالی برای ثبت سند افتتاحیه (اختیاری)
   */
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  fiscal_period_id?: string;
}