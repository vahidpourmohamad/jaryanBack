// src/modules/global-catalog/dto/create-global-distributor.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional, IsString, IsBoolean, IsObject,
  MaxLength, Length,
} from 'class-validator';

/**
 * DTO ایجاد توزیع‌کننده گلوبال.
 *
 * فقط اطلاعات هویتی/تماس. هیچ فیلد قراردادی/قیمتی ندارد.
 */
export class CreateGlobalDistributorDto {
  @ApiProperty({
    description: 'کد یکتای داخلی سیستم',
    example: 'DIST-0001',
    maxLength: 30,
  })
  @IsString()
  @MaxLength(30)
  code: string;

  @ApiPropertyOptional({ description: 'شناسه ملی', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  national_id?: string;

  @ApiPropertyOptional({ description: 'کد اقتصادی', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  economic_code?: string;

  @ApiPropertyOptional({ description: 'شماره ثبت شرکت', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  registration_number?: string;

  @ApiProperty({ description: 'نام فارسی توزیع‌کننده', maxLength: 255 })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ description: 'نام لاتین', maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name_en?: string;

  @ApiPropertyOptional({ description: 'نام تجاری کوتاه', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  brand_name?: string;

  @ApiPropertyOptional({ description: 'تلفن ثابت', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ description: 'تلفن همراه', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  mobile?: string;

  @ApiPropertyOptional({ description: 'ایمیل', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  email?: string;

  @ApiPropertyOptional({ description: 'وب‌سایت', maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  website?: string;

  @ApiPropertyOptional({ description: 'فکس', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  fax?: string;

  @ApiPropertyOptional({ description: 'کد کشور ISO 3166-1 alpha-2', default: 'IR' })
  @IsOptional()
  @IsString()
  @Length(2, 2)
  country_code?: string;

  @ApiPropertyOptional({ description: 'استان', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  province?: string;

  @ApiPropertyOptional({ description: 'شهر', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  city?: string;

  @ApiPropertyOptional({ description: 'آدرس کامل' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'کد پستی', maxLength: 15 })
  @IsOptional()
  @IsString()
  @MaxLength(15)
  postal_code?: string;

  @ApiPropertyOptional({ description: 'نام شخص تماس', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  contact_person_name?: string;

  @ApiPropertyOptional({ description: 'تلفن شخص تماس', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  contact_person_phone?: string;

  @ApiPropertyOptional({ description: 'سمت شخص تماس', maxLength: 60 })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  contact_person_role?: string;

  @ApiPropertyOptional({ description: 'آدرس لوگو' })
  @IsOptional()
  @IsString()
  logo_url?: string;

  @ApiPropertyOptional({ description: 'وضعیت تأیید', default: false })
  @IsOptional()
  @IsBoolean()
  is_verified?: boolean;

  @ApiPropertyOptional({ description: 'وضعیت فعال بودن', default: true })
  @IsOptional()
  @IsBoolean()
  is_enabled?: boolean;

 
  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @ApiPropertyOptional({ description: 'یادداشت' })
  @IsOptional()
  @IsString()
  notes?: string;
}