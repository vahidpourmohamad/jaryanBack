// src/modules/global-catalog/dto/create-global-product.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsBoolean,
  IsInt,
  IsNumberString,
  IsArray,
  IsObject,
  MaxLength,
  Min,
  IsIn,
  Length,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO ایجاد محصول گلوبال.
 *
 * توجه: تمام مبالغ به ریال و به‌صورت رشته عددی (برای پشتیبانی از bigint)
 * دریافت می‌شوند. وزن/حجم/ابعاد هم به ترتیب گرم/میلی‌لیتر/میلی‌متر هستند.
 */
export class CreateGlobalProductDto {
  // ===== بارکدها =====

  @ApiPropertyOptional({ description: 'بارکد GS1 (EAN-13/UPC-A/GTIN-14)', maxLength: 14 })
  @IsOptional()
  @IsString()
  @MaxLength(14)
  gs1_barcode?: string;

  @ApiPropertyOptional({ description: 'بارکد ملی ایران (۱۳ رقمی)', maxLength: 13 })
  @IsOptional()
  @IsString()
  @MaxLength(13)
  national_barcode?: string;

  @ApiPropertyOptional({ description: 'بارکد کارتن (ITF-14)', maxLength: 14 })
  @IsOptional()
  @IsString()
  @MaxLength(14)
  carton_gs1_barcode?: string;

  // ===== نام و توضیحات =====

  @ApiProperty({ description: 'نام فارسی محصول', maxLength: 255 })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ description: 'نام لاتین', maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name_en?: string;

  @ApiPropertyOptional({ description: 'توضیح کامل' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'توضیح کوتاه', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  short_description?: string;

  @ApiPropertyOptional({ description: 'کلمات کلیدی', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  // ===== تولیدکننده و برند =====

  @ApiPropertyOptional({ description: 'کد تولیدکننده' })
  @IsOptional()
  @IsString()
  manufacturer_code?: string;

  @ApiPropertyOptional({ description: 'شناسه تولیدکننده' })
  @IsOptional()
  @IsString()
  manufacturer_id?: string;

  @ApiPropertyOptional({ description: 'نام برند' })
  @IsOptional()
  @IsString()
  brand_name?: string;

  // ===== دسته‌بندی =====

  @ApiPropertyOptional({ description: 'کد دسته' })
  @IsOptional()
  @IsString()
  category_code?: string;

  @ApiPropertyOptional({ description: 'شناسه دسته' })
  @IsOptional()
  @IsString()
  category_id?: string;

  @ApiPropertyOptional({ description: 'زیرشاخه متنی' })
  @IsOptional()
  @IsString()
  sub_category?: string;

  // ===== قیمت مرجع =====

  @ApiPropertyOptional({
    description: 'قیمت مرجع اولیه به ریال (رشته bigint)',
    example: '1500000',
    default: '0',
  })
  @IsOptional()
  @IsNumberString()
  last_price?: string;

  // ===== رسانه =====

  @ApiPropertyOptional({ description: 'آدرس تصویر اصلی' })
  @IsOptional()
  @IsString()
  main_image_url?: string;

  @ApiPropertyOptional({ description: 'آرایه تصاویر', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  image_urls?: string[];

  // ===== مشخصات فیزیکی =====

  @ApiPropertyOptional({
    enum: ['piece', 'kg', 'gram', 'liter', 'ml', 'pack', 'box'],
    default: 'piece',
  })
  @IsOptional()
  @IsIn(['piece', 'kg', 'gram', 'liter', 'ml', 'pack', 'box'])
  base_unit?: string;

  @ApiPropertyOptional({ description: 'وزن واحد پایه (گرم)', example: '250' })
  @IsOptional()
  @IsNumberString()
  weight_grams?: string;

  @ApiPropertyOptional({ description: 'حجم واحد پایه (میلی‌لیتر)', example: '1500' })
  @IsOptional()
  @IsNumberString()
  volume_ml?: string;

  @ApiPropertyOptional({ description: 'طول (میلی‌متر)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  length_mm?: number;

  @ApiPropertyOptional({ description: 'عرض (میلی‌متر)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  width_mm?: number;

  @ApiPropertyOptional({ description: 'ارتفاع (میلی‌متر)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  height_mm?: number;

  // ===== بسته‌بندی =====

  @ApiPropertyOptional({ description: 'تعداد واحد در کارتن', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  units_per_carton?: number;

  @ApiPropertyOptional({ description: 'وزن کارتن (گرم)' })
  @IsOptional()
  @IsNumberString()
  carton_weight_grams?: string;

  @ApiPropertyOptional({ description: 'نوع بسته‌بندی' })
  @IsOptional()
  @IsString()
  packaging_type?: string;

  // ===== عمر مفید =====

  @ApiPropertyOptional({ description: 'عمر مفید (روز)', example: 180 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  shelf_life_days?: number;

  @ApiPropertyOptional({ description: 'حداقل عمر مفید هنگام خرید (روز)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  min_shelf_life_at_receipt?: number;

  @ApiPropertyOptional({
    enum: ['ambient', 'refrigerated', 'frozen', 'cool_dry'],
    default: 'ambient',
  })
  @IsOptional()
  @IsIn(['ambient', 'refrigerated', 'frozen', 'cool_dry'])
  storage_conditions?: string;

  @ApiPropertyOptional({ description: 'حداقل دما (سانتی‌گراد)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  storage_temp_min_c?: number;

  @ApiPropertyOptional({ description: 'حداکثر دما (سانتی‌گراد)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  storage_temp_max_c?: number;

  // ===== تازگی و رژیم =====

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_fresh?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_frozen?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_organic?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_halal?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_vegan?: boolean;

  // ===== انطباق =====

  @ApiPropertyOptional({ description: 'کد کشور ISO 3166-1 alpha-2', default: 'IR' })
  @IsOptional()
  @IsString()
  @Length(2, 2)
  country_of_origin?: string;

  @ApiPropertyOptional({ description: 'درصد مالیات (مثلاً 9.00)', default: '0' })
  @IsOptional()
  @IsNumberString()
  tax_rate?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_prescription?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_alcoholic?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_tobacco?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  age_restricted?: boolean;

  @ApiPropertyOptional({ description: 'آلرژن‌ها', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergens?: string[];


  @IsOptional()
  @IsObject()
  nutrition_facts?: Record<string, any>;

  // ===== متادیتا =====

@ApiPropertyOptional({
  description: 'وضعیت تأیید — معمولاً فقط با endpoint verify تغییر می‌کند',
  default: false,
})
@IsOptional()
@IsBoolean()
is_verified?: boolean;
  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @ApiPropertyOptional({ description: 'وضعیت فعال بودن', default: true })
  @IsOptional()
  @IsBoolean()
  is_enabled?: boolean;
}