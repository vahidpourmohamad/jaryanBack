// src/modules/inventory-layers/dto/product-layers-query.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

export class ProductLayersQueryDto {
  @ApiPropertyOptional({ description: 'فیلتر بر انبار خاص' })
  @IsOptional() @IsUUID()
  warehouse_id?: string;

  @ApiPropertyOptional({ description: 'نمایش لایه‌های مصرف‌شده هم', default: false })
  @IsOptional() @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  include_zero?: boolean;
}