import {
  IsOptional, IsNumber, IsInt, IsString, IsArray,
  IsIn, IsBoolean, Min, Max, IsDateString, IsPositive, ArrayMaxSize,
} from 'class-validator';

const PAYMENT_TERMS = [
  'cash', 'credit', 'cheque', 'consignment',
  'shop_debt', 'next_invoice_settlement',
] as const;

export class UpsertOfferDto {
  @IsNumber() @Min(0)
  price_rial: number;

  @IsOptional() @IsNumber() @Min(0) @Max(100)
  tax_rate?: number;

  @IsOptional() @IsString()
  promo_label?: string;

  @IsOptional() @IsNumber() @Min(0)
  promo_price?: number;

  @IsOptional() @IsDateString()
  promo_valid_until?: string;

  @IsOptional() @IsNumber() @Min(0)
  min_order_qty?: number;

  @IsOptional() @IsNumber() @Min(0)
  max_order_qty?: number;

  @IsOptional() @IsNumber() @IsPositive()
  pack_size?: number;

  @IsOptional()
  @IsIn(['in_stock', 'low', 'out_of_stock', 'on_order'])
  stock_status?: string;

  @IsOptional() @IsNumber() @Min(0)
  available_qty?: number;

  @IsOptional() @IsInt() @Min(0)
  lead_time_days?: number;

  @IsOptional() @IsIn(['express', 'standard'])
  shipping_type?: string;

  @IsOptional() @IsArray() @ArrayMaxSize(6)
  @IsIn(PAYMENT_TERMS as unknown as string[], { each: true })
  payment_terms?: string[];

  @IsOptional() @IsBoolean()
  is_returnable?: boolean;

  @IsOptional() @IsNumber() @Min(0) @Max(100)
  return_percent?: number;

  @IsOptional() @IsString()
  notes?: string;

  @IsOptional() @IsBoolean()
  is_active?: boolean;
}