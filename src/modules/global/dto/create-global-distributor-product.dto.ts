// src/modules/global-catalog/dto/create-global-distributor-product.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsOptional, IsString, IsObject } from 'class-validator';

/**
 * DTO اتصال یک محصول به توزیع‌کننده.
 */
export class CreateGlobalDistributorProductDto {
  @ApiProperty({ description: 'شناسه توزیع‌کننده' })
  @IsUUID()
  distributor_id: string;

  @ApiProperty({ description: 'شناسه محصول گلوبال' })
  @IsUUID()
  global_product_id: string;

 
  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @ApiPropertyOptional({ description: 'یادداشت' })
  @IsOptional()
  @IsString()
  notes?: string;
}