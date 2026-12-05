import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  IsDateString,
  IsUUID,
  Min,
  ValidateNested,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { UpdateInvoiceAdjustmentDto } from './update-invoice-adjustment.dto';
import { UpdateInvoiceSalespersonDto } from './update-invoice-salesperson.dto';

export class UpdateInvoiceItemDto {
  @ApiProperty() @IsUUID() product_id: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() warehouse_id?: string;
  @ApiProperty() @IsNumber() @Min(0) quantity: number;
  @ApiProperty() @IsNumber() @Min(0) unit_price: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) discount?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) vat_rate?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) vat?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
}

export class UpdateInvoiceDto {
  @ApiPropertyOptional() @IsOptional() @IsUUID() party_id?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() date?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() due_date?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) discount_percent?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) discount_amount?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) transport_fee?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) vat_rate?: number;
  
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdateInvoiceAdjustmentDto)
    extra_charges?: UpdateInvoiceAdjustmentDto[];
  
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdateInvoiceSalespersonDto)
    salespersons?: UpdateInvoiceSalespersonDto[];
    
  @IsIn(['sale', 'purchase', 'sale_return', 'purchase_return'])
  type: string;
  @ApiProperty({ type: [UpdateInvoiceItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateInvoiceItemDto)
  items: UpdateInvoiceItemDto[];
}