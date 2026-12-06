// src/modules/global-catalog/dto/global-product-filters.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean, IsInt, IsArray, IsIn, Min } from 'class-validator';
import { Type } from 'class-transformer';

/** فیلترهای جستجوی محصولات گلوبال. */
export class GlobalProductFiltersDto {
  @ApiPropertyOptional({ description: 'جستجو در نام/برند/توضیح' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'کد دسته' })
  @IsOptional()
  @IsString()
  category_code?: string;

  @ApiPropertyOptional({ description: 'کد تولیدکننده' })
  @IsOptional()
  @IsString()
  manufacturer_code?: string;

  @ApiPropertyOptional({ description: 'فقط محصولات تازه' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_fresh?: boolean;

  @ApiPropertyOptional({ description: 'فقط محصولات ارگانیک' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_organic?: boolean;

  @ApiPropertyOptional({ description: 'فقط محصولات فعال' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_enabled?: boolean;

  @ApiPropertyOptional({ description: 'فقط محصولات تأییدشده' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_verified?: boolean;

  @ApiPropertyOptional({ enum: ['ambient', 'refrigerated', 'frozen', 'cool_dry'] })
  @IsOptional()
  @IsIn(['ambient', 'refrigerated', 'frozen', 'cool_dry'])
  storage_conditions?: string;

  @ApiPropertyOptional({ enum: ['piece', 'kg', 'gram', 'liter', 'ml', 'pack', 'box'] })
  @IsOptional()
  @IsIn(['piece', 'kg', 'gram', 'liter', 'ml', 'pack', 'box'])
  base_unit?: string;

  @ApiPropertyOptional({ description: 'شروع بازه قیمت (ریال)' })
  @IsOptional()
  @IsString()
  price_from?: string;

  @ApiPropertyOptional({ description: 'پایان بازه قیمت (ریال)' })
  @IsOptional()
  @IsString()
  price_to?: string;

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

  @ApiPropertyOptional({ default: 'created_at' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'created_at';

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'DESC' })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}