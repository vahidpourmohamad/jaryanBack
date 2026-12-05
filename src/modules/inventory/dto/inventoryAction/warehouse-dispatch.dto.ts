// src/inventory/dto/warehouse-dispatch.dto.ts
import { Type } from 'class-transformer';
import {
  IsUUID,
  IsDateString,
  IsOptional,
  IsString,
  IsNumber,
  Min,
  ValidateNested,
  IsArray,
} from 'class-validator';

export class DispatchItemDto {
  @IsUUID('4')
  item_id: string; // شناسه invoice_item

  @IsNumber()
  @Min(0)
  dispatch_quantity: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class WarehouseDispatchDto {
  @IsUUID('4')
  invoice_id: string;

  @IsUUID('4')
  warehouse_id: string;

  @IsOptional()
  @IsDateString()
  dispatch_date?: string;

  @IsOptional()
  @IsUUID('4')
  dispatched_by?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DispatchItemDto)
  items: DispatchItemDto[]; // آرایه به جای Record
}