import {
  IsUUID, IsDateString, IsOptional, IsString,
  IsArray, ValidateNested, ArrayMinSize,
  IsNumber, IsInt, Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderItemDto {
  @IsUUID()
  global_product_id: string;

  @IsOptional() @IsUUID()
  local_product_id?: string;

  @IsOptional() @IsUUID()
  offer_id?: string;

  @IsNumber() @Min(0.0001)
  requested_qty: number;

  @IsOptional() @IsInt() @Min(0)
  buyer_unit_price?: number;

  @IsOptional() @IsString()
  notes?: string;
}

export class CreateOrderDto {
  @IsUUID()
  distributor_id: string;

  @IsOptional() @IsDateString()
  requested_delivery_date?: string;

  @IsOptional() @IsString()
  buyer_notes?: string;

  @IsArray() @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}