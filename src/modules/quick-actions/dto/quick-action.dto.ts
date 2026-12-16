// src/modules/quick-actions/dto/quick-action.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID,
  IsOptional,
  IsString,
  IsNotEmpty,
  IsNumberString,
  IsIn,
  IsDateString,
  ValidateIf,
} from 'class-validator';

// ============================================================================
// Quick Payroll — پرداخت حقوق
// ============================================================================
export class QuickPayrollDto {
  @ApiPropertyOptional({
    description:
      'شناسه کارمند (party). اگر داده شود، اولویت دارد بر employee_name ' +
      'و تافزیل اختصاصی خود party استفاده می‌شود.',
    example: 'c1d2e3f4-...',
  })
  @IsOptional()
  @IsUUID()
  party_id?: string;

  @ApiPropertyOptional({
    description:
      'نام کارمند. فقط اگر party_id داده نشود لازم است. ' +
      'در این حالت backend به‌طور خودکار party ایجاد/پیدا می‌کند.',
    example: 'علی رضایی',
  })
  @ValidateIf((o) => !o.party_id)
  @IsString({ message: 'نام کارمند باید متن باشد' })
  @IsNotEmpty({ message: 'یکی از party_id یا employee_name الزامی است' })
  employee_name?: string;

  @ApiProperty({
    description: 'مبلغ حقوق به ریال (bigint، بدون اعشار)',
    example: '15000000',
  })
  @IsNumberString()
  amount: string;

  @ApiPropertyOptional({
    enum: ['cash', 'bank'],
    description:
      'نوع پرداخت. اگر payment_account_id داده شود نادیده گرفته می‌شود.',
    default: 'cash',
  })
  @IsOptional()
  @IsIn(['cash', 'bank'])
  payment_type?: string;

  @ApiPropertyOptional({
    description: 'شناسه صندوق یا حساب بانکی پرداخت (از bank_accounts)',
    example: 'a1b2c3d4-...',
  })
  @IsOptional()
  @IsUUID()
  payment_account_id?: string;

  @ApiPropertyOptional({
    description: 'تاریخ پرداخت (YYYY-MM-DD) — پیش‌فرض: امروز',
    example: '2025-12-13',
  })
  @IsOptional()
  @IsDateString()
  date?: string;
}

// ============================================================================
// Quick Expense — هزینه سریع (اجاره، پلاستیک، حمل و ...)
// ============================================================================
export class QuickExpenseDto {
  @ApiProperty({
    description:
      'کلید دسته‌بندی هزینه. مقادیر مجاز: ' +
      'rent, packaging, cleaning, transport, utilities, maintenance, other',
    example: 'rent',
    enum: [
      'rent',
      'packaging',
      'cleaning',
      'transport',
      'utilities',
      'maintenance',
      'other',
    ],
  })
  @IsString()
  @IsNotEmpty()
  preset_key: string;

  @ApiProperty({
    description: 'مبلغ هزینه به ریال (bigint، بدون اعشار)',
    example: '5000000',
  })
  @IsNumberString()
  amount: string;

  @ApiPropertyOptional({
    description: 'توضیحات تکمیلی که به شرح سند اضافه می‌شود',
    example: 'اجاره آذر ۱۴۰۴',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    enum: ['cash', 'bank'],
    description:
      'نوع پرداخت. اگر payment_account_id داده شود نادیده گرفته می‌شود.',
    default: 'cash',
  })
  @IsOptional()
  @IsIn(['cash', 'bank'])
  payment_type?: string;

  @ApiPropertyOptional({
    description: 'شناسه صندوق یا حساب بانکی پرداخت (از bank_accounts)',
    example: 'a1b2c3d4-...',
  })
  @IsOptional()
  @IsUUID()
  bank_account_id?: string;

  @ApiPropertyOptional({
    description: 'تاریخ هزینه (YYYY-MM-DD) — پیش‌فرض: امروز',
    example: '2025-12-13',
  })
  @IsOptional()
  @IsDateString()
  date?: string;
}

// ============================================================================
// Cash Payment — پرداخت نقدی به شخص
// ============================================================================
export class CashPaymentDto {
  @ApiProperty({
    description: 'شناسه شخص (party) — طرف حساب دریافت‌کننده',
    example: 'c1d2e3f4-...',
  })
  @IsUUID()
  party_id: string;

  @ApiProperty({
    description: 'مبلغ پرداخت به ریال (bigint)',
    example: '3000000',
  })
  @IsNumberString()
  amount: string;

  @ApiPropertyOptional({
    description: 'توضیحات تکمیلی',
    example: 'پرداخت بابت خرید لوازم',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'تاریخ پرداخت (YYYY-MM-DD) — پیش‌فرض: امروز',
    example: '2025-12-13',
  })
  @IsOptional()
  @IsDateString()
  date?: string;
}

// ============================================================================
// Partner Withdrawal — برداشت شریک
// ============================================================================
export class PartnerWithdrawalDto {
  @ApiProperty({
    description: 'شناسه party شریک (باید از قبل در parties ثبت شده باشد)',
    example: 'd5e6f7a8-...',
  })
  @IsUUID()
  partner_party_id: string;

  @ApiProperty({
    description: 'مبلغ برداشت به ریال (bigint)',
    example: '10000000',
  })
  @IsNumberString()
  amount: string;

  @ApiPropertyOptional({
    description: 'توضیحات برداشت',
    example: 'برداشت شخصی شریک',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'تاریخ برداشت (YYYY-MM-DD) — پیش‌فرض: امروز',
    example: '2025-12-13',
  })
  @IsOptional()
  @IsDateString()
  date?: string;
}

// ============================================================================
// Cash to Bank — واریز صندوق به بانک
// ============================================================================
export class CashToBankDto {
  @ApiProperty({
    description: 'شناسه صندوق مبدأ (bank_accounts با type=cash)',
    example: 'f1a2b3c4-...',
  })
  @IsUUID()
  cash_box_id: string;

  @ApiProperty({
    description: 'شناسه بانک مقصد (bank_accounts با type=bank)',
    example: 'a1b2c3d4-...',
  })
  @IsUUID()
  bank_account_id: string;

  @ApiProperty({
    description: 'مبلغ واریز به ریال (bigint)',
    example: '20000000',
  })
  @IsNumberString()
  amount: string;

  @ApiPropertyOptional({
    description: 'توضیحات واریز',
    example: 'واریز روزانه به بانک',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'تاریخ واریز (YYYY-MM-DD) — پیش‌فرض: امروز',
    example: '2025-12-13',
  })
  @IsOptional()
  @IsDateString()
  date?: string;
}