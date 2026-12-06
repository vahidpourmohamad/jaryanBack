// src/modules/global-catalog/dto/global-manufacturer-filters.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsBoolean,
  IsInt,
  IsIn,
  Min,
  Length,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO فیلترهای جستجوی تولیدکنندگان گلوبال.
 *
 * تمام فیلدها اختیاری هستند و در صورت نبود، فیلتری اعمال نمی‌شود.
 */
export class GlobalManufacturerFiltersDto {
  @ApiPropertyOptional({
    description: 'جستجو در نام فارسی، نام لاتین، کد یا شناسه ملی',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  search?: string;

  @ApiPropertyOptional({
    description: 'کد کشور ISO 3166-1 alpha-2 (مثلاً IR، TR، CN)',
  })
  @IsOptional()
  @IsString()
  @Length(2, 2)
  country_code?: string;

  @ApiPropertyOptional({ description: 'فقط تولیدکنندگان فعال' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_enabled?: boolean;

  @ApiPropertyOptional({ description: 'شناسه ملی تولیدکننده' })
  @IsOptional()
  @IsString()
  national_id?: string;

  @ApiPropertyOptional({ description: 'شماره صفحه (پیش‌فرض ۱)', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'تعداد در هر صفحه (پیش‌فرض ۲۰)', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'فیلد مرتب‌سازی',
    enum: ['name', 'code', 'created_at', 'updated_at', 'country_code'],
    default: 'name',
  })
  @IsOptional()
  @IsIn(['name', 'code', 'created_at', 'updated_at', 'country_code'])
  sortBy?: string = 'name';

  @ApiPropertyOptional({
    description: 'جهت مرتب‌سازی',
    enum: ['ASC', 'DESC'],
    default: 'ASC',
  })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'ASC';
}