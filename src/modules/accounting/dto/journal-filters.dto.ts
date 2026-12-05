import { IsOptional, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterConditionDto {
  @ApiPropertyOptional({ example: 'Contains', description: 'نوع عملگر: Contains, Equals, StartsWith, EndsWith, Between, GreaterThan, LessThan' })
  @IsOptional()
  @IsString()
  operation?: string;

  @ApiPropertyOptional({ example: 'متن جستجو', description: 'مقدار فیلتر' })
  @IsOptional()
  @IsString()
  value?: string;

  @ApiPropertyOptional({ example: '2024-01-01', description: 'مقدار دوم (برای بین بازه)' })
  @IsOptional()
  @IsString()
  value2?: string;
}

export class JournalFiltersDto {
  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  date?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  entryNumber?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  description?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  amount?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  status?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  referenceType?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  sourceType?: FilterConditionDto[];

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  limit?: number = 20;

  @ApiPropertyOptional({ example: 'createdAt', description: 'فیلد مرتب‌سازی' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({ example: 'DESC', enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}