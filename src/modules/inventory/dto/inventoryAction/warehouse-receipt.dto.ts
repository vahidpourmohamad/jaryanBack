// src/inventory/dto/warehouse-receipt.dto.ts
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

export class ReceiptItemDto {
  @IsUUID('4')
  item_id: string; // شناسه invoice_item

  @IsNumber()
  @Min(0)
  received_quantity: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  damaged_quantity?: number = 0;

  @IsOptional()
  @IsNumber()
  @Min(0)
  unit_cost?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class WarehouseReceiptDto {
  @IsUUID('4')
  invoice_id: string;

  @IsUUID('4')
  warehouse_id: string;

  @IsOptional()
  @IsDateString()
  receipt_date?: string;

  @IsOptional()
  @IsUUID('4')
  received_by?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceiptItemDto)
  items: ReceiptItemDto[]; // تغییر از Record به آرایه
}