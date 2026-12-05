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

export class PartyFiltersDto {
  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس نام' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  name?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس کد ملی/اقتصادی' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  national_id?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس تلفن' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  phone?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس موبایل' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  mobile?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس ایمیل' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  email?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس نوع شخص (individual/legal)' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  type?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس وضعیت فعال' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  is_enabled?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس موجودی (balance)' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  balance?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس کد تفصیل' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  tafzil_code?: FilterConditionDto[];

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