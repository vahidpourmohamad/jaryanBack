// src/modules/payment/dto/vat/pay-vat.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsDateString,
    IsInt,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    Min,
} from 'class-validator';

export class PayVatDto {
    @ApiProperty({
        description: 'شناسه حساب بانکی مبدأ',
        example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    })
    @IsUUID('4')
    bank_account_id: string;

    @ApiProperty({
        description: 'مبلغ پرداختی به ریال',
        example: 50000000,
        minimum: 1,
    })
    @IsInt()
    @Min(1)
    amount: number;

    @ApiPropertyOptional({
        description: 'تاریخ پرداخت (ISO 8601). پیش‌فرض: امروز',
        example: '2026-09-30',
    })
    @IsOptional()
    @IsDateString()
    payment_date?: string;

    @ApiPropertyOptional({
        description: 'شماره فیش/رسید پرداخت',
        example: 'VAT-1405-001',
        maxLength: 100,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    reference_number?: string;

    @ApiPropertyOptional({
        description: 'توضیحات',
        maxLength: 1000,
    })
    @IsOptional()
    @IsString()
    @MaxLength(1000)
    description?: string;

    @ApiPropertyOptional({
        description: 'شناسه دوره مالی',
    })
    @IsOptional()
    @IsUUID('4')
    fiscal_period_id?: string;
}