// src/modules/inventory-write-offs/dto/to-temp.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID, IsOptional, IsString, IsDateString, IsArray, ValidateNested, ArrayMinSize, IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { WriteOffItemDto } from './write-off-item.dto';

export class ToTempDto {
  @ApiProperty() @IsUUID() source_warehouse_id: string;
  @ApiProperty() @IsUUID() target_warehouse_id: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() write_off_date?: string;
  @ApiPropertyOptional({ enum: ['expired', 'damaged', 'spoiled', 'other'] })
  @IsOptional() @IsIn(['expired', 'damaged', 'spoiled', 'other']) reason_code?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() reason_notes?: string;
  @ApiProperty({ type: [WriteOffItemDto] })
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true })
  @Type(() => WriteOffItemDto) items: WriteOffItemDto[];
}