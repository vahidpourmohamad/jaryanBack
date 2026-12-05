// src/modules/employees/dto/create-employee.dto.ts
//
// DTO ایجاد کارمند — نسخه v2
// شامل فیلدهای جدید: salary_mode, base_daily_salary, agreed_salary,
//                     is_hard_job, payment_type

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsBoolean,
    IsDateString,
    IsEnum,
    IsInt,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    Min,
    Max,
    MaxLength,
    MinLength,
    ValidateIf,
} from 'class-validator';

// ============================================================
// Enums
// ============================================================

export enum SalaryMode {
    LEGAL = 'legal',
    MANUAL = 'manual',
}

export enum PaymentType {
    DAILY = 'daily',
    HOURLY = 'hourly',
}

export enum Gender {
    MALE = 'male',
    FEMALE = 'female',
}

export enum MaritalStatus {
    SINGLE = 'single',
    MARRIED = 'married',
}

export enum ContractType {
    PERMANENT = 'permanent',
    TEMPORARY = 'temporary',
    LABOR = 'labor',
}

// ============================================================
// DTO
// ============================================================

export class CreateEmployeeDto {
    // ============================================================
    // رابطه با Party
    // ============================================================

    @ApiPropertyOptional({
        description: 'شناسه شخص مرتبط (اگر خالی باشد، کارمند بدون Party ساخته می‌شود)',
        example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    })
    @IsOptional()
    @IsUUID('4')
    party_id?: string;

    // ============================================================
    // اطلاعات هویتی
    // ============================================================

    @ApiPropertyOptional({
        description: 'کد پرسنلی (یکتا در شرکت)',
        example: 'EMP-001',
    })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    personnel_code?: string;

    @ApiProperty({
        description: 'نام',
        example: 'علی',
    })
    @IsString()
    @MinLength(1)
    @MaxLength(100)
    first_name: string;

    @ApiProperty({
        description: 'نام خانوادگی',
        example: 'محمدی',
    })
    @IsString()
    @MinLength(1)
    @MaxLength(100)
    last_name: string;

    @ApiPropertyOptional({
        description: 'کد ملی (۱۰ رقم)',
        example: '0012345678',
    })
    @IsOptional()
    @IsString()
    @MaxLength(10)
    national_id?: string;

    @ApiPropertyOptional({
        description: 'تاریخ تولد (ISO 8601)',
        example: '1990-01-01T00:00:00.000Z',
    })
    @IsOptional()
    @IsDateString()
    birth_date?: string;

    @ApiPropertyOptional({
        description: 'جنسیت',
        enum: Gender,
        example: Gender.MALE,
    })
    @IsOptional()
    @IsEnum(Gender)
    gender?: Gender;

    @ApiPropertyOptional({
        description: 'وضعیت تأهل',
        enum: MaritalStatus,
        example: MaritalStatus.MARRIED,
    })
    @IsOptional()
    @IsEnum(MaritalStatus)
    marital_status?: MaritalStatus;

    @ApiPropertyOptional({
        description: 'تعداد فرزندان (برای محاسبه حق اولاد)',
        example: 2,
        default: 0,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(20)
    children_count?: number;

    // ============================================================
    // اطلاعات استخدامی
    // ============================================================

    @ApiPropertyOptional({
        description: 'تاریخ شروع به کار (ISO 8601) — برای محاسبه پایه سنوات',
        example: '2020-01-01T00:00:00.000Z',
    })
    @IsOptional()
    @IsDateString()
    employment_date?: string;

    @ApiPropertyOptional({
        description: 'نوع قرارداد',
        enum: ContractType,
        example: ContractType.PERMANENT,
    })
    @IsOptional()
    @IsEnum(ContractType)
    contract_type?: ContractType;

    @ApiPropertyOptional({
        description: 'عنوان شغلی',
        example: 'کارشناس فروش',
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    job_title?: string;

    @ApiPropertyOptional({
        description: 'دپارتمان',
        example: 'فروش',
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    department?: string;

    @ApiPropertyOptional({
        description: 'ساعت کار روزانه (ساعت)',
        example: 7.33,
        default: 7.33,
    })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(24)
    daily_work_hours?: number;

    // ============================================================
    // حالت محاسبه حقوق (v2)
    // ============================================================

    @ApiPropertyOptional({
        description:
            'حالت محاسبه حقوق:\n' +
            '- legal: محاسبه اتوماتیک طبق قانون کار\n' +
            '- manual: حقوق توافقی (خارج از قانون کار)',
        enum: SalaryMode,
        default: SalaryMode.LEGAL,
        example: SalaryMode.LEGAL,
    })
    @IsOptional()
    @IsEnum(SalaryMode)
    salary_mode?: SalaryMode;

    @ApiPropertyOptional({
        description:
            'حقوق پایه روزانه (فقط در حالت legal). ' +
            'اگر خالی باشد، حداقل مزد قانونی از تنظیمات استفاده می‌شود.',
        example: 5541850,
    })
    @ValidateIf((o) => o.salary_mode === SalaryMode.LEGAL || !o.salary_mode)
    @IsOptional()
    @IsNumber()
    @Min(0)
    base_daily_salary?: number;

    @ApiPropertyOptional({
        description: 'مبلغ حقوق توافقی ماهانه (فقط در حالت manual)',
        example: 500000000,
    })
    @ValidateIf((o) => o.salary_mode === SalaryMode.MANUAL)
    @IsOptional()
    @IsNumber()
    @Min(0)
    agreed_salary?: number;

    @ApiPropertyOptional({
        description: 'آیا شغل سخت و زیان‌آور است؟ (ساعت موظفی ۳۶ ساعت در هفته)',
        default: false,
    })
    @IsOptional()
    @IsBoolean()
    is_hard_job?: boolean;

    @ApiPropertyOptional({
        description: 'نوع محاسبه: روزانه یا ساعتی',
        enum: PaymentType,
        default: PaymentType.DAILY,
    })
    @IsOptional()
    @IsEnum(PaymentType)
    payment_type?: PaymentType;

    // ============================================================
    // اطلاعات بیمه
    // ============================================================

    @ApiPropertyOptional({
        description: 'شماره بیمه تأمین اجتماعی',
        example: '1234567890',
    })
    @IsOptional()
    @IsString()
    @MaxLength(20)
    insurance_number?: string;

    @ApiPropertyOptional({
        description: 'تاریخ شروع بیمه (ISO 8601)',
        example: '2020-01-01T00:00:00.000Z',
    })
    @IsOptional()
    @IsDateString()
    insurance_start_date?: string;

    // ============================================================
    // اطلاعات بانکی
    // ============================================================

    @ApiPropertyOptional({
        description: 'نام بانک',
        example: 'بانک ملی',
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    bank_name?: string;

    @ApiPropertyOptional({
        description: 'شماره حساب بانکی',
        example: '0201234567001',
    })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    bank_account_number?: string;

    @ApiPropertyOptional({
        description: 'شماره شبا (بدون IR)',
        example: '123456789012345678901234',
    })
    @IsOptional()
    @IsString()
    @MaxLength(26)
    sheba_number?: string;

    // ============================================================
    // وضعیت
    // ============================================================

    @ApiPropertyOptional({
        description: 'فعال/غیرفعال',
        default: true,
    })
    @IsOptional()
    @IsBoolean()
    is_active?: boolean;
}