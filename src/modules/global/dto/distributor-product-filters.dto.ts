// src/modules/global-catalog/dto/distributor-product-filters.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, IsBoolean, IsInt, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * فیلترهای جستجوی اتصال‌های توزیع‌کننده ↔ محصول.
 */
export class DistributorProductFiltersDto {
  @ApiPropertyOptional({ description: 'شناسه توزیع‌کننده' })
  @IsOptional()
  @IsUUID()
  distributor_id?: string;

  @ApiPropertyOptional({ description: 'شناسه محصول' })
  @IsOptional()
  @IsUUID()
  global_product_id?: string;

  @ApiPropertyOptional({ description: 'جستجو در نام محصول یا بارکد' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'فقط اتصال‌های فعال' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_enabled?: boolean;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;

  @ApiPropertyOptional({
    enum: ['created_at', 'updated_at', 'product_name'],
    default: 'created_at',
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'created_at';

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'DESC' })
  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}