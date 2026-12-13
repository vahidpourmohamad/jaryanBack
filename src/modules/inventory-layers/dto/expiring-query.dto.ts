// src/modules/inventory-layers/dto/expiring-query.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional, IsUUID, IsBoolean, IsInt, Min, Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class ExpiringQueryDto {
  @ApiPropertyOptional({ description: 'تعداد روز آینده', default: 30 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(365)
  days_ahead?: number = 30;

  @ApiPropertyOptional({ description: 'شامل اقلام منقضی هم باشد', default: true })
  @IsOptional() @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  include_expired?: boolean = true;

  @ApiPropertyOptional({ description: 'فیلتر بر یک انبار' })
  @IsOptional() @IsUUID()
  warehouse_id?: string;
}