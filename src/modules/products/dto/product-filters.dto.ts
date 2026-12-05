import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsArray, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterConditionDto {
  @ApiPropertyOptional() @IsOptional() @IsString() operation?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() value?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() value2?: string;
}

export class ProductFiltersDto {
  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional() @IsArray() @Type(() => FilterConditionDto)
  name?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional() @IsArray() @Type(() => FilterConditionDto)
  sku?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional() @IsArray() @Type(() => FilterConditionDto)
  barcode?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional() @IsArray() @Type(() => FilterConditionDto)
  category_name?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional() @IsArray() @Type(() => FilterConditionDto)
  sale_price?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional() @IsArray() @Type(() => FilterConditionDto)
  stock_quantity?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional() @IsArray() @Type(() => FilterConditionDto)
  is_active?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional() @IsArray() @Type(() => FilterConditionDto)
  is_service?: FilterConditionDto[];

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page?: number;

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  limit?: number;

  @ApiPropertyOptional() @IsOptional() @IsString()
  sortBy?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  sortOrder?: string;
}