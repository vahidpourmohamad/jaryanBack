import {
  IsUUID,
  IsIn,
  IsDateString,
  IsOptional,
  IsString,
  IsNumber,
  IsArray,
  ValidateNested,
  ArrayMinSize,
  IsInt,
  Min,
  IsPositive,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';

// ──────────────────────── DTO اقلام فاکتور ────────────────────────
export class CreateInvoiceItemDto {
  @IsUUID()
  product_id: string;

  @IsOptional()
  @IsUUID()
  warehouse_id?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  unit_price?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  discount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  vat_rate?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  vat?: number;

  @IsOptional()
  @IsString()
  description?: string;
}

// ──────────────────────── DTO اضافات / کسورات ────────────────────────
export class CreateInvoiceAdjustmentDto {
  @IsIn(['charge', 'deduction'])
  type: 'charge' | 'deduction';

  @IsInt()
  @IsPositive()
  amount: number;

  @IsOptional()
  @IsString()
  description?: string;
}

// ──────────────────────── DTO بازاریابان / فروشندگان ────────────────────────
export class CreateInvoiceSalespersonDto {
  @IsUUID()
  party_id: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  commission_amount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  commission_percent?: number;

  @IsOptional()
  @IsString()
  description?: string;
}

// ──────────────────────── DTO اصلی فاکتور ────────────────────────
export class CreateInvoiceDto {


  @IsUUID()
  party_id: string;

  @IsIn(['sale', 'purchase', 'sale_return', 'purchase_return'])
  type: 'sale' | 'purchase' | 'sale_return' | 'purchase_return';

  @IsDateString()
  date: string;

  @IsOptional()
  @IsDateString()
  due_date?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discount_percent?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  discount_amount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  transport_fee?: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDto)
  items: CreateInvoiceItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceAdjustmentDto)
  extra_charges?: CreateInvoiceAdjustmentDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceSalespersonDto)
  salespersons?: CreateInvoiceSalespersonDto[];

  @IsOptional()
  @IsUUID()
  fiscal_period_id?: string;
}