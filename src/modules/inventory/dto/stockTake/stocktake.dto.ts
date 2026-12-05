// src/inventory/dto/stocktake.dto.ts
import { IsUUID, IsDateString, IsArray, ValidateNested, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

class StocktakeItemDto {
  @IsUUID() product_id: string;
  @IsNumber() system_qty: number;
  @IsNumber() counted_qty: number;
}

export class StocktakeDto {
  @IsUUID() warehouse_id: string;
  @IsDateString() date: string;
  @IsOptional() @IsString() notes?: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => StocktakeItemDto) items: StocktakeItemDto[];
}