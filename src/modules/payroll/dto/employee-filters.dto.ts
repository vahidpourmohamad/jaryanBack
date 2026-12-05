

// src/modules/parties/dto/party-filters.dto.ts
import { IsOptional, IsString, IsArray, ValidateNested, IsInt, Min, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterConditionDto {
  @ApiPropertyOptional({ 
    example: 'contains', 
    description: 'نوع عملگر: contains, equals, startsWith, endsWith, between, greaterThan, lessThan, in' 
  })
  @IsOptional()
  @IsString()
  operation?: string;

  @ApiPropertyOptional({ example: 'متن جستجو', description: 'مقدار فیلتر' })
  @IsOptional()
  @IsString()
  value?: string;

  @ApiPropertyOptional({ example: '2024-01-01', description: 'مقدار دوم (برای between)' })
  @IsOptional()
  @IsString()
  value2?: string;
}

export class EmployeeQueryDto {

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس نام' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  personnel_code?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس کد ملی/اقتصادی' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  full_name?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس کد ملی/اقتصادی' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  is_active?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس تلفن' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  national_id?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس موبایل' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  job_title?: FilterConditionDto[];

  

  @ApiPropertyOptional({ example: 1, description: 'شماره صفحه' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 20, description: 'تعداد آیتم در هر صفحه' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;

  @ApiPropertyOptional({ example: 'created_at', description: 'فیلد مرتب‌سازی' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'created_at';

  @ApiPropertyOptional({ example: 'DESC', enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}