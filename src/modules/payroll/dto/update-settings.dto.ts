// src/modules/payroll/dto/update-settings.dto.ts
//
// DTO به‌روزرسانی تنظیمات حقوق — نسخه v2
// Endpoint: PUT /payroll/v2/settings
//
// نکته: همه فیلدها اختیاری هستند. هر فیلدی که ارسال نشود، مقدارش تغییر نمی‌کند.

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsBoolean,
    IsInt,
    IsNumber,
    IsOptional,
    Max,
    Min,
} from 'class-validator';

export class UpdateSettingsDto {
    // ============================================================
    // مبالغ قانونی پایه
    // ============================================================

    @ApiPropertyOptional({
        description: 'حداقل دستمزد روزانه (ریال)',
        example: 5541850,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    min_daily_wage?: number;

    @ApiPropertyOptional({
        description: 'حداقل دستمزد ماهانه (ریال)',
        example: 166255500,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    min_monthly_wage?: number;

    @ApiPropertyOptional({
        description: 'حق مسکن ماهانه (ریال)',
        example: 30000000,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    housing_amount?: number;

    @ApiPropertyOptional({
        description: 'بن کارگری ماهانه (ریال)',
        example: 22000000,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    bonus_amount?: number;

    @ApiPropertyOptional({
        description: 'کمک هزینه اقلام مصرفی خانوار (ریال)',
        example: 22000000,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    grocery_amount?: number;

    @ApiPropertyOptional({
        description: 'حق تاهل ماهانه (ریال)',
        example: 5000000,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    marriage_benefit?: number;

    @ApiPropertyOptional({
        description: 'حق اولاد برای هر فرزند (ریال)',
        example: 16625550,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    child_benefit?: number;

    @ApiPropertyOptional({
        description: 'پایه سنوات روزانه برای سابقه ۱ سال (ریال)',
        example: 166667,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    seniority_daily_base?: number;

    // ============================================================
    // نرخ‌های بیمه
    // ============================================================

    @ApiPropertyOptional({
        description: 'نرخ بیمه سهم کارمند (بین ۰ تا ۱)',
        example: 0.07,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(1)
    insurance_employee_rate?: number;

    @ApiPropertyOptional({
        description: 'نرخ بیمه سهم کارفرما (بین ۰ تا ۱)',
        example: 0.20,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(1)
    insurance_employer_rate?: number;

    @ApiPropertyOptional({
        description: 'نرخ بیمه بیکاری (بین ۰ تا ۱)',
        example: 0.03,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(1)
    unemployment_rate?: number;

    @ApiPropertyOptional({
        description: 'سقف دستمزد مشمول بیمه (ریال) — معمولاً ۷ برابر حداقل مزد روزانه × ۳۰',
        example: 1163788500,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    insurance_ceiling?: number;

    // ============================================================
    // ضرایب قانون کار
    // ============================================================

    @ApiPropertyOptional({
        description: 'ضریب اضافه‌کاری (طبق قانون = ۱.۴)',
        example: 1.40,
    })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(5)
    overtime_rate?: number;

    @ApiPropertyOptional({
        description: 'ضریب شب‌کاری (طبق قانون = ۰.۳۵ برای غیرنوبتی‌ها)',
        example: 0.35,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(5)
    night_rate?: number;

    @ApiPropertyOptional({
        description: 'ضریب جمعه‌کاری (طبق قانون = ۰.۴)',
        example: 0.40,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(5)
    friday_rate?: number;

    // ============================================================
    // مالیات
    // ============================================================

    @ApiPropertyOptional({
        description: 'آیا محاسبه مالیات فعال است؟',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    tax_enabled?: boolean;

    @ApiPropertyOptional({
        description: 'سقف معافیت مالیاتی ماهانه (ریال)',
        example: 333333333,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    tax_monthly_exemption?: number;

    @ApiPropertyOptional({
        description: 'نرخ مالیات برای درآمد بالای معافیت (بین ۰ تا ۱)',
        example: 0.10,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(1)
    tax_rate?: number;

    // ============================================================
    // ساعات کار
    // ============================================================

    @ApiPropertyOptional({
        description: 'ساعات کار هفتگی (طبق قانون = ۴۴)',
        example: 44,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(60)
    weekly_hours?: number;

    @ApiPropertyOptional({
        description: 'ساعات کار روزانه (طبق قانون = ۷.۳۳)',
        example: 7.33,
    })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(24)
    daily_hours?: number;

    @ApiPropertyOptional({
        description: 'ساعات کار هفتگی مشاغل سخت (طبق قانون = ۳۶)',
        example: 36,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(60)
    hard_job_weekly_hours?: number;

    @ApiPropertyOptional({
        description: 'ساعات کار روزانه مشاغل سخت (طبق قانون = ۶)',
        example: 6.00,
    })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(24)
    hard_job_daily_hours?: number;

    // ============================================================
    // مرخصی و عیدی
    // ============================================================

    @ApiPropertyOptional({
        description: 'مرخصی استحقاقی سالانه (روز)',
        example: 26,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(60)
    annual_leave_days?: number;

    @ApiPropertyOptional({
        description: 'حداقل عیدی (ضریب ماه)',
        example: 2.0,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(12)
    eidi_min_months?: number;

    @ApiPropertyOptional({
        description: 'حداکثر عیدی (ضریب ماه)',
        example: 3.0,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(12)
    eidi_max_months?: number;
}