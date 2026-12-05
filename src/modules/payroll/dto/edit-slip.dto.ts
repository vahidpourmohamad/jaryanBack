// src/modules/payroll/dto/edit-slip.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsBoolean,
    IsInt,
    IsNumber,
    IsOptional,
    Min,
} from 'class-validator';

export class EditSlipDto {
    @ApiPropertyOptional({
        description: 'روز کارکرد — فقط برای فیش‌های legal',
        example: 30,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    working_days?: number;

    @ApiPropertyOptional({
        description: 'ساعت اضافه‌کاری — فقط برای فیش‌های legal',
        example: 10,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    overtime_hours?: number;

    @ApiPropertyOptional({
        description: 'ساعت شب‌کاری — فقط برای فیش‌های legal',
        example: 0,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    night_hours?: number;

    @ApiPropertyOptional({
        description: 'ساعت جمعه‌کاری — فقط برای فیش‌های legal',
        example: 0,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    friday_hours?: number;

    @ApiPropertyOptional({
        description: 'روز ماموریت — فقط برای فیش‌های legal',
        example: 0,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    mission_days?: number;

    @ApiPropertyOptional({
        description: 'ساعت جلسه — فقط برای فیش‌های legal',
        example: 0,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    meeting_hours?: number;

    @ApiPropertyOptional({
        description: 'سایر پرداختی‌ها (ریال)',
        example: 0,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    other_earnings?: number;

    @ApiPropertyOptional({
        description: 'سایر کسور (ریال)',
        example: 0,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    other_deductions?: number;

    @ApiPropertyOptional({
        description: 'فعال/غیرفعال بودن بیمه — فقط برای فیش‌های legal',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    insurance_enabled?: boolean;

    @ApiPropertyOptional({
        description:
            'مبلغ حقوق توافقی ماهانه (ریال) — فقط برای فیش‌های manual. ' +
            'اگر ارسال نشود، مقدار قبلی حفظ می‌شود.',
        example: 500000000,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    manual_salary?: number;

    @ApiPropertyOptional({
        description: 'آیا پس از ذخیره، فیش مجدداً محاسبه شود؟',
        default: true,
    })
    @IsOptional()
    @IsBoolean()
    recalculate?: boolean;
}