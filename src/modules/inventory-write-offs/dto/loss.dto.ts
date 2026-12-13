// src/modules/inventory-write-offs/dto/loss.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID, IsOptional, IsString, IsDateString, IsArray, ValidateNested, ArrayMinSize,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { WriteOffItemDto } from './write-off-item.dto';

export class LossDto {
  @ApiProperty() @IsUUID() warehouse_id: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() loss_date?: string;
  @ApiPropertyOptional({ enum: ['missing', 'theft', 'other'] })
  @IsOptional() @IsString() reason_code?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() reason_notes?: string;
  @ApiProperty({ type: [WriteOffItemDto] })
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true })
  @Type(() => WriteOffItemDto) items: WriteOffItemDto[];
    @ApiPropertyOptional({
    description: 'نوع عملیات: inventory_loss (پیش‌فرض) یا inventory_dispose',
    enum: ['inventory_loss', 'inventory_dispose'],
    default: 'inventory_loss',
  })
  @IsOptional()
  @IsIn(['inventory_loss', 'inventory_dispose'])
  source_type?: string;
}