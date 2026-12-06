// src/modules/global-catalog/dto/global-distributor-filters.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional, IsString, IsBoolean, IsInt, IsIn, Min, MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * فیلترهای جستجوی توزیع‌کنندگان.
 */
export class GlobalDistributorFiltersDto {
  @ApiPropertyOptional({ description: 'جستجو در نام، کد، شناسه ملی، تلفن' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  search?: string;

  @ApiPropertyOptional({ description: 'فیلتر استان' })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiPropertyOptional({ description: 'فیلتر شهر' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'فقط تأییدشده‌ها' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_verified?: boolean;

  @ApiPropertyOptional({ description: 'فقط فعال‌ها' })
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
    enum: ['name', 'code', 'created_at', 'updated_at', 'province'],
    default: 'name',
  })
  @IsOptional()
  @IsIn(['name', 'code', 'created_at', 'updated_at', 'province'])
  sortBy?: string = 'name';

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'ASC' })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'ASC';
}