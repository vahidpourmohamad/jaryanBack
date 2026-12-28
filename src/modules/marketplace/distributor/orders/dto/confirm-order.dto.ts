import {
  IsArray, ValidateNested, IsUUID, IsOptional,
  IsNumber, Min, IsString, IsIn, IsInt, IsDateString, ArrayMinSize,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ConfirmOrderItemDto {
  @IsUUID()
  item_id: string;

  @IsOptional() @IsNumber() @Min(0.0001)
  confirmed_qty?: number;

  @IsOptional() @IsInt() @Min(0)
  confirmed_unit_price?: number;

  @IsOptional() @IsInt() @Min(0)
  discount_amount?: number;

  @IsOptional() @IsNumber() @Min(0)
  tax_rate?: number;

  @IsOptional() @IsBoolean()
  is_rejected?: boolean;

  @IsOptional() @IsString()
  rejection_reason?: string;
}

export class ConfirmOrderDto {
  @IsArray() @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ConfirmOrderItemDto)
  items: ConfirmOrderItemDto[];

  @IsOptional() @IsIn(['express', 'standard'])
  shipping_type?: string;

  @IsOptional() @IsIn([
    'cash', 'credit', 'cheque', 'consignment',
    'shop_debt', 'next_invoice_settlement',
  ])
  payment_terms?: string;

  @IsOptional() @IsDateString()
  confirmed_delivery_date?: string;

  @IsOptional() @IsInt() @Min(0)
  transport_fee?: number;

  @IsOptional() @IsInt() @Min(0)
  discount_amount?: number;

  @IsOptional() @IsString()
  distributor_notes?: string;
}

export class ShipOrderDto {
  @IsOptional() @IsString()
  tracking_note?: string;
}