// src/modules/payment/dto/vat/update-vat-payment.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsDateString,
    IsInt,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    Min,
} from 'class-validator';

export class UpdateVatPaymentDto {
    @ApiPropertyOptional({
        description: 'مبلغ جدید (ریال). اگر ارسال نشود، مقدار قبلی حفظ می‌شود',
        example: 75000000,
        minimum: 1,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    amount?: number;

    @ApiPropertyOptional({
        description: 'شناسه حساب بانکی جدید',
    })
    @IsOptional()
    @IsUUID('4')
    bank_account_id?: string;

    @ApiPropertyOptional({
        description: 'تاریخ پرداخت جدید (ISO 8601)',
        example: '2026-10-05',
    })
    @IsOptional()
    @IsDateString()
    payment_date?: string;

    @ApiPropertyOptional({
        description: 'شماره فیش جدید',
        maxLength: 100,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    reference_number?: string;

    @ApiPropertyOptional({
        description: 'توضیحات جدید',
        maxLength: 1000,
    })
    @IsOptional()
    @IsString()
    @MaxLength(1000)
    description?: string;

    @ApiPropertyOptional({
        description: 'شناسه دوره مالی جدید',
    })
    @IsOptional()
    @IsUUID('4')
    fiscal_period_id?: string;
}