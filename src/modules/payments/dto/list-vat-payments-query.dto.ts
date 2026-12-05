// src/modules/payment/dto/vat/list-vat-payments-query.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsDateString,
    IsInt,
    IsOptional,
    Max,
    Min,
} from 'class-validator';

export class ListVatPaymentsQueryDto {
    @ApiPropertyOptional({
        description: 'تاریخ شروع (ISO 8601)',
        example: '2026-01-01',
    })
    @IsOptional()
    @IsDateString()
    start_date?: string;

    @ApiPropertyOptional({
        description: 'تاریخ پایان (ISO 8601)',
        example: '2026-12-31',
    })
    @IsOptional()
    @IsDateString()
    end_date?: string;

    @ApiPropertyOptional({
        description: 'شماره صفحه (پیش‌فرض: 1)',
        example: 1,
        default: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number;

    @ApiPropertyOptional({
        description: 'تعداد در صفحه (پیش‌فرض: 20)',
        example: 20,
        default: 20,
        maximum: 200,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(200)
    page_size?: number;
}