// src/modules/inventory/dto/stocktake-v2/bulk-update.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';

export class BulkItemDto {
    @IsUUID('4')
    product_id: string;

    @IsNumber()
    counted_quantity: number;

    @IsOptional()
    @IsString()
    reason_code?: string;

    @IsOptional()
    @IsString()
    reason_notes?: string;
}

export class BulkUpdateStocktakeDto {
    @ApiProperty({ type: [BulkItemDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => BulkItemDto)
    items: BulkItemDto[];
}