import { IsOptional, IsString, IsUUID, IsDateString, IsInt, Min, IsArray, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class AuditFiltersDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  table_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  record_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['INSERT', 'UPDATE', 'DELETE', 'DISABLE', 'ENABLE'])
  action?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  changed_by?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tables?: string[];

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 50;
}