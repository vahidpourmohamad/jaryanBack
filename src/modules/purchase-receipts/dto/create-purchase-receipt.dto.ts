// src/modules/purchase-receipts/dto/create-purchase-receipt.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID, IsOptional, IsString, IsNumberString, IsArray,
  IsDateString, ValidateNested, ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

// src/modules/purchase-receipts/dto/create-purchase-receipt.dto.ts

export class PurchaseReceiptItemDto {
  @ApiProperty() @IsUUID() product_id: string;
  @ApiProperty() @IsNumberString() quantity: string;
  @ApiProperty() @IsNumberString() unit_price: string;

  // ⭐ جدید: قیمت خرید کل (منبع حقیقت)
  @ApiPropertyOptional({
    description:
      'قیمت خرید کل برای این قلم — همان چیزی که کاربر پرداخت کرده. '
      + 'اگر داده شود، تخفیف تعدیل از unit_price × qty محاسبه می‌شود.',
  })
  @IsOptional()
  @IsNumberString()
  total_price?: string;

  @ApiPropertyOptional() @IsOptional() @IsNumberString() sale_price?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumberString() discount?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumberString() vat_rate?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumberString() damaged_quantity?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() production_date?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() expiry_date?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() batch_number?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
}

export class CreatePurchaseReceiptDto {
  @ApiProperty() @IsUUID() distributor_id: string;
  @ApiProperty() @IsUUID() warehouse_id: string;

  @ApiPropertyOptional() @IsOptional() @IsDateString() receipt_date?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;

  @ApiProperty({ type: [PurchaseReceiptItemDto] })
  @IsArray() @ArrayMinSize(1)
  @ValidateNested({ each: true }) @Type(() => PurchaseReceiptItemDto)
  items: PurchaseReceiptItemDto[];
}