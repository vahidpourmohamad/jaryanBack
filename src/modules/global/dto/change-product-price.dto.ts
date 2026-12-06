// src/modules/global-catalog/dto/change-product-price.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumberString, IsOptional, IsString, IsIn, MaxLength } from 'class-validator';

/** DTO تغییر قیمت مرجع محصول (توسط ادمین). */
export class ChangeProductPriceDto {
  @ApiProperty({ description: 'قیمت جدید به ریال (bigint رشته)', example: '2500000' })
  @IsNumberString()
  new_price: string;

  @ApiPropertyOptional({
    description: 'نوع تغییر',
    enum: ['manual', 'import', 'bulk_update', 'api'],
    default: 'manual',
  })
  @IsOptional()
  @IsIn(['manual', 'import', 'bulk_update', 'api'])
  change_type?: string;

  @ApiPropertyOptional({ description: 'دلیل تغییر', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  change_reason?: string;
}