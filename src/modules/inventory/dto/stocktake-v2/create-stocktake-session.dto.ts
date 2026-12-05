// src/modules/inventory/dto/stocktake-v2/create-stocktake-session.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsEnum, IsInt, IsOptional, IsString, IsUUID, Max, Min, MaxLength,
} from 'class-validator';

export enum SessionType {
    FULL = 'full',
    CYCLE = 'cycle',
    SPOT = 'spot',
    CATEGORY = 'category',
    LOCATION = 'location',
}

export enum StocktakeMode {
    SIMPLE = 'simple',
    GUIDED = 'guided',
}

export enum CountingMethod {
    GUIDED = 'guided_count',
    BLIND = 'blind_count',
}

export class CreateStocktakeSessionDto {
    @ApiProperty({ description: 'شناسه انبار' })
    @IsUUID('4')
    warehouse_id: string;

    @ApiPropertyOptional({
        enum: SessionType,
        default: SessionType.FULL,
        description: 'نوع انبارگردانی',
    })
    @IsOptional()
    @IsEnum(SessionType)
    session_type?: SessionType;

    @ApiPropertyOptional({
        enum: StocktakeMode,
        default: StocktakeMode.SIMPLE,
    })
    @IsOptional()
    @IsEnum(StocktakeMode)
    mode?: StocktakeMode;

    @ApiPropertyOptional({
        enum: CountingMethod,
        default: CountingMethod.GUIDED,
        description: 'guided_count: موجودی سیستم نمایش داده می‌شود | blind_count: پنهان',
    })
    @IsOptional()
    @IsEnum(CountingMethod)
    counting_method?: CountingMethod;

    @ApiPropertyOptional({
        description: 'فیلتر اقلام — {category_ids: [...], product_ids: [...], location: "A1"}',
        example: { category_ids: ['uuid1'], location: 'A1' },
    })
    @IsOptional()
    scope_filter?: {
        category_ids?: string[];
        product_ids?: string[];
        location?: string;
    };

    @ApiPropertyOptional({
        description: 'درصد آستانه برای Reason خودکار',
        example: 5.00,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(100)
    auto_reason_threshold_pct?: number;

    @ApiPropertyOptional({
        description: 'مبلغ آستانه (ریال) برای Reason خودکار',
        example: 500000,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    auto_reason_threshold_value?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(1000)
    notes?: string;
}