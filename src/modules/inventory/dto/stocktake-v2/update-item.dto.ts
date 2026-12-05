// src/modules/inventory/dto/stocktake-v2/update-item.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class UpdateStocktakeItemDto {
    @ApiProperty({ description: 'شناسه قلم' })
    @IsUUID('4')
    item_id: string;

    @ApiPropertyOptional({ description: 'تعداد شمارش‌شده' })
    @IsOptional()
    @IsNumber()
    @Min(0)
    counted_quantity?: number;

    @ApiPropertyOptional({ description: 'علامت نشده (skip)' })
    @IsOptional()
    @IsBoolean()
    is_skipped?: boolean;

    @ApiPropertyOptional({ description: 'پیدا نشد (not found)' })
    @IsOptional()
    @IsBoolean()
    is_not_found?: boolean;

    @ApiPropertyOptional({ description: 'کد دلیل' })
    @IsOptional()
    @IsString()
    reason_code?: string;

    @ApiPropertyOptional({ description: 'توضیح دلیل' })
    @IsOptional()
    @IsString()
    reason_notes?: string;
}