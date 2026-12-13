// src/modules/inventory-write-offs/dto/write-off-item.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsNumberString, IsOptional } from 'class-validator';

export class WriteOffItemDto {
  @ApiProperty() @IsUUID() product_id: string;
  @ApiProperty() @IsNumberString() quantity: string;
  @ApiPropertyOptional({ description: 'شناسه لایه خاص (اختیاری)' })
  @IsOptional() @IsUUID() layer_id?: string;
  @ApiPropertyOptional({
    description:
      'قیمت واحد — فقط برای محصولات بدون موجودی (حالت فانتوم). '
      + 'اگر خالی باشد، از products.cost_price استفاده می‌شود.',
  })
  @IsOptional() @IsNumberString() unit_cost?: string;
}