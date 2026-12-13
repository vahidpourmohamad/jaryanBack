// src/modules/inventory-write-offs/dto/dispose.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID, IsOptional, IsString, IsDateString, IsArray, ValidateNested, ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { WriteOffItemDto } from './write-off-item.dto';

export class DisposeDto {
  @ApiProperty() @IsUUID() warehouse_id: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() dispose_date?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() reason_notes?: string;
  @ApiProperty({ type: [WriteOffItemDto] })
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true })
  @Type(() => WriteOffItemDto) items: WriteOffItemDto[];
}