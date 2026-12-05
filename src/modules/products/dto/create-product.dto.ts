// src/modules/products/dto/create-product.dto.ts

import {
  IsString,
  IsOptional,
  IsUUID,
  IsNumber,
  Min,
  IsBoolean,
  IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ description: 'نام محصول' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'شناسه دسته‌بندی' })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiPropertyOptional({ description: 'کد محصول (SKU)' })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiPropertyOptional({
    description: 'روش قیمت‌گذاری موجودی',
    enum: ['fifo', 'lifo', 'weighted_average'],
    default: 'fifo',
  })
  @IsOptional()
  @IsIn(['fifo', 'lifo', 'weighted_average'])
  inventory_method?: string;

  @ApiPropertyOptional({ description: 'آیا کنترل موجودی دارد؟', default: true })
  @IsOptional()
  @IsBoolean()
  is_inventory_controlled?: boolean;

  @ApiPropertyOptional({ description: 'انبار پیش‌فرض' })
  @IsOptional()
  @IsUUID()
  default_warehouse_id?: string;

  @ApiPropertyOptional({ description: 'کد مالیاتی کالا یا خدمات' })
  @IsOptional()
  @IsString()
  tax_product_id?: string;

  @ApiPropertyOptional({ description: 'واحد اندازه‌گیری مالیاتی' })
  @IsOptional()
  @IsString()
  tax_unit_code?: string;

  @ApiPropertyOptional({ description: 'نرخ مالیات بر ارزش افزوده مودیان', default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  tax_vat_rate?: number;   // ← اضافه شد

  @ApiPropertyOptional({ description: 'بارکد' })
  @IsOptional()
  @IsString()
  barcode?: string;

  @ApiPropertyOptional({ description: 'واحد اندازه‌گیری' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({ description: 'قیمت تمام‌شده (ریال)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  cost_price?: number;

  @ApiPropertyOptional({ description: 'قیمت فروش (ریال)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sale_price?: number;

  @ApiPropertyOptional({ description: 'نرخ مالیات بر ارزش افزوده فروش', default: 9 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  vat_rate?: number;

  @ApiPropertyOptional({ description: 'آیا خدمت است؟', default: false })
  @IsOptional()
  @IsBoolean()
  is_service?: boolean;

  @ApiPropertyOptional({ description: 'آیا فعال است؟', default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @ApiPropertyOptional({ description: 'حداقل موجودی' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  min_stock_level?: number;

  @ApiPropertyOptional({ description: 'حداکثر موجودی' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  max_stock_level?: number;

  @ApiPropertyOptional({ description: 'وزن (کیلوگرم)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;

  @ApiPropertyOptional({ description: 'توضیحات' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'شناسه تفصیل' })
  @IsOptional()
  @IsUUID()
  tafzil_id?: string;

  @ApiPropertyOptional({ description: 'کد تفصیل' })
  @IsOptional()
  @IsString()
  tafzil_code?: string;

  @ApiPropertyOptional({ description: 'موقعیت فیزیکی در انبار' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ description: 'آدرس تصویر محصول' })
  @IsOptional()
  @IsString()
  image_url?: string;

  // ================== فیلدهای موجودی اولیه ==================

  @ApiPropertyOptional({ description: 'موجودی اولیه (تعداد)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  opening_stock?: number;

  @ApiPropertyOptional({ description: 'بهای واحد موجودی اولیه (ریال)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  opening_unit_cost?: number;

  @ApiPropertyOptional({
    description: 'نوع حساب مقابل برای سند افتتاحیه',
    enum: ['capital', 'retained_earnings'],
    default: 'capital',
  })
  @IsOptional()
  @IsIn(['capital', 'retained_earnings'])
  contra_type?: string;

  @ApiPropertyOptional({ description: 'شناسه دوره مالی' })
  @IsOptional()
  @IsUUID()
  fiscal_period_id?: string;
}