// src/modules/global-catalog/dto/create-global-manufacturer.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean, Length, MaxLength } from 'class-validator';

export class CreateGlobalManufacturerDto {
  @ApiProperty({ description: 'کد یکتای تولیدکننده', maxLength: 30 })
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

  @ApiPropertyOptional({ description: 'کد کشور ISO', default: 'IR' })
  @IsOptional()
  @IsString()
  @Length(2, 2)
  country_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  national_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  logo_url?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_enabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}