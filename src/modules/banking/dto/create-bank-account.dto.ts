// src/modules/banking/dto/create-bank-account.dto.ts

import {
  IsString,
  IsOptional,
  IsNumber,
  Min,
  IsBoolean,
  MaxLength,
  IsIn,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO برای ایجاد حساب بانکی/صندوق/تنخواه
 */
export class CreateBankAccountDto {
  /**
   * نوع حساب: bank، cash، petty_cash
   */
  @ApiProperty({ enum: ['bank', 'cash', 'petty_cash'], default: 'bank' })
  @IsIn(['bank', 'cash', 'petty_cash'])
  type: string = 'bank';

  @ApiProperty({ description: 'نام بانک/صندوق/تنخواه' })
  @IsString()
  bank_name: string;

  @ApiPropertyOptional({ description: 'نام شعبه (فقط برای بانک)' })
  @IsOptional()
  @IsString()
  branch_name?: string;

  @ApiPropertyOptional({ description: 'شماره حساب (فقط برای بانک)' })
  @IsOptional()
  @IsString()
  account_number?: string;

  @ApiPropertyOptional({ description: 'شماره شبا (فقط برای بانک)' })
  @IsOptional()
  @IsString()
  iban?: string;

  @ApiPropertyOptional({ description: 'شماره کارت (فقط برای بانک)' })
  @IsOptional()
  @IsString()
  @MaxLength(16)
  card_number?: string;

  @ApiPropertyOptional({ description: 'نام دارنده حساب یا مسئول صندوق/تنخواه' })
  @IsOptional()
  @IsString()
  account_holder_name?: string;

  @ApiPropertyOptional({ description: 'کد ملی/شناسه ملی (۱۰ رقم)' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  national_id?: string;

  @ApiPropertyOptional({ description: 'شماره تماس' })
  @IsOptional()
  @IsString()
  @MaxLength(15)
  phone?: string;

  @ApiPropertyOptional({ default: 'IRR' })
  @IsOptional()
  @IsString()
  currency_code?: string;

  @ApiPropertyOptional({ default: 0, description: 'مانده اولیه به ریال' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  opening_balance?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_default?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_enabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  /**
   * نوع حساب مقابل برای سند افتتاحیه (در صورت وجود مانده اولیه)
   * capital: سرمایه اولیه (کد 301)
   * retained_earnings: سود و زیان انباشته (کد 306)
   */
  @ApiPropertyOptional({
    enum: ['capital', 'retained_earnings'],
    default: 'capital',
    description: 'در صورت وجود مانده اولیه الزامی است',
  })
  @IsOptional()
  @IsIn(['capital', 'retained_earnings'])
  contra_type?: string = 'capital';

  @ApiPropertyOptional({
    description: 'شناسه دوره مالی (اگر خالی باشد دوره باز فعلی استفاده می‌شود)',
  })
  @IsOptional()
  @IsUUID()
  fiscal_period_id?: string;
}