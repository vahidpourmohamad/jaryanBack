// src/modules/inventory/dto/stocktake-v2/review-item.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';

export class ReviewItemDto {
    @IsUUID('4')
    item_id: string;

    @IsString()
    reason_code: string;

    @IsOptional()
    @IsString()
    reason_notes?: string;
}

export class ReviewStocktakeDto {
    @ApiProperty({ type: [ReviewItemDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ReviewItemDto)
    items: ReviewItemDto[];
}