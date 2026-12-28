// src/modules/system-messages/dto/system-message-filters.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsBoolean,
  IsInt,
  IsIn,
  Min,
  Max,
} from 'class-validator';

export class SystemMessageFiltersDto {
  @ApiPropertyOptional({ description: 'جستجو در عنوان و متن' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: ['info', 'warning', 'danger', 'success'],
  })
  @IsOptional()
  @IsIn(['info', 'warning', 'danger', 'success'])
  severity?: string;

  @ApiPropertyOptional({ description: 'دسته (مثلاً inventory, sync)' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    enum: ['active', 'dismissed', 'resolved', 'expired'],
    default: 'active',
  })
  @IsOptional()
  @IsIn(['active', 'dismissed', 'resolved', 'expired'])
  status?: string;

  @ApiPropertyOptional({
    description: 'فقط خوانده‌نشده‌ها (معادل status=active)',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  unread_only?: boolean;

  @ApiPropertyOptional({ description: 'حداقل اولویت (۱=فوری)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(9)
  min_priority?: number;

  @ApiPropertyOptional({ description: 'حداکثر اولویت' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(9)
  max_priority?: number;

  @ApiPropertyOptional({ description: 'نوع موجودیت مرتبط' })
  @IsOptional()
  @IsString()
  related_entity_type?: string;

  @ApiPropertyOptional({ description: 'شناسه موجودیت مرتبط' })
  @IsOptional()
  @IsString()
  related_entity_id?: string;

  @ApiPropertyOptional({
    enum: ['created_at', 'priority', 'severity'],
    default: 'priority',
  })
  @IsOptional()
  @IsIn(['created_at', 'priority', 'severity'])
  sortBy?: string;

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'ASC' })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 50, description: 'حداکثر ۲۰۰' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;
}