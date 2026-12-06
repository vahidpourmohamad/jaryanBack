// src/modules/global-catalog/dto/create-global-product-category.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, IsUUID, IsBoolean, Min, MaxLength } from 'class-validator';

export class CreateGlobalProductCategoryDto {
  @ApiProperty({ description: 'کد یکتای دسته', maxLength: 30 })
  @IsString()
  @MaxLength(30)
  code: string;

  @ApiProperty({ description: 'نام فارسی', maxLength: 255 })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name_en?: string;

  @ApiPropertyOptional({ description: 'شناسه دسته والد' })
  @IsOptional()
  @IsUUID()
  parent_id?: string;

  @ApiPropertyOptional({ description: 'سطح درخت (۱=ریشه)', default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  level?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  icon_url?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  color_hex?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  display_order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_enabled?: boolean;
}