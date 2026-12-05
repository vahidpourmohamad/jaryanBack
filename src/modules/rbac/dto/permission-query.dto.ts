import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class PermissionQueryDto {
  @ApiPropertyOptional({ description: 'فیلتر بر اساس کد' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({ description: 'فیلتر بر اساس resource' })
  @IsOptional()
  @IsString()
  resource?: string;

  @ApiPropertyOptional({ description: 'فیلتر بر اساس action' })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional({ description: 'فیلتر بر اساس فعال بودن' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  is_enabled?: boolean;

  @ApiPropertyOptional({ description: 'شماره صفحه', default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'تعداد آیتم در صفحه', default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number = 10;
}