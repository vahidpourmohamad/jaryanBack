// src/modules/parties/dto/query-parties.dto.ts
import { IsOptional, IsString, IsInt, Min, IsEnum, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export enum FilterType {
  CONTAINS = 0,
  EQUALS = 1,
  STARTS_WITH = 2,
  ENDS_WITH = 3,
  GREATER_THAN = 4,
  LESS_THAN = 8,
  BETWEEN = 6,
}

export class ColumnFilterDto {
  @IsString()
  field: string;

  @IsString()
  value: string;

  @IsEnum(FilterType)
  type: FilterType;

  @IsOptional()
  @IsString()
  secondValue?: string;
}

export class QueryPartiesDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  pageSize?: number = 20;

  @IsOptional()
  @IsString()
  sortField?: string;

  @IsOptional()
  @Type(() => Boolean)
  isAscending?: boolean = true;

  @IsOptional()
  filters?: Record<string, ColumnFilterDto>;
}