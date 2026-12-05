// dto/create-invoice.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID, IsIn, IsDateString, IsOptional, IsNumber, IsArray, ValidateNested, Min, IsString } from 'class-validator';

class InvoiceItemDto {
  @IsUUID()
  product_id: string;

  @IsUUID()
  warehouse_id: string;

  @IsNumber()
  @Min(0)
  quantity: number;

 @ApiProperty({ description: 'دوره مالی', required: false })
  @IsOptional()
  @IsUUID()
  fiscal_period_id?: string;

  @IsNumber()
  @Min(0)
  unit_price: number;

  @IsOptional()
  @IsNumber()
  discount?: number = 0;

  @IsOptional()
  @IsNumber()
  vat_rate?: number = 9;

  @IsOptional()
  @IsNumber()
  vat?: number = 0;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateInvoiceDto {
  @IsUUID()
  company_id: string;

  @IsUUID()
  party_id: string;

  @IsIn(['sale', 'purchase', 'sale_return', 'purchase_return'])
  type: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsDateString()
  due_date?: string;

  @IsOptional()
  @IsNumber()
  discount_percent?: number;

  @IsOptional()
  @IsNumber()
  discount_amount?: number;

  @IsOptional()
  @IsNumber()
  transport_fee?: number;

  @IsOptional()
  @IsNumber()
  vat_rate?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsUUID()
  created_by?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  items: InvoiceItemDto[];
}