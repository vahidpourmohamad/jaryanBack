// src/modules/inventory/dto/stocktake-v2/apply-stocktake.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class ApplyStocktakeDto {
    @ApiPropertyOptional({
        description: 'تاریخ اعمال (ISO) — پیش‌فرض امروز',
        example: '2026-09-21',
    })
    @IsOptional()
    @IsDateString()
    apply_date?: string;
}