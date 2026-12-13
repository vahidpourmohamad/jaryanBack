// src/modules/inventory-write-offs/dto/return.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID, IsOptional, IsString, IsDateString, IsArray, ValidateNested, ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { WriteOffItemDto } from './write-off-item.dto';

export class ReturnDto {
  @ApiProperty() @IsUUID() warehouse_id: string;
  @ApiProperty() @IsUUID() distributor_id: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() return_date?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() reason_notes?: string;
  @ApiProperty({ type: [WriteOffItemDto] })
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true })
  @Type(() => WriteOffItemDto) items: WriteOffItemDto[];
}