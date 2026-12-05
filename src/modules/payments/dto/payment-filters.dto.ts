// src/modules/payments/dto/payment-filters.dto.ts
import { IsOptional, IsString, IsArray, ValidateNested, IsInt, Min, IsIn, IsDateString } from 'class-validator';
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

export class PaymentFiltersDto {
  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس شماره سند' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  payment_no?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس شماره سند حسابداری' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  journal_entry_number?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس نام شخص' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  party_name?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس مبلغ' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  amount?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس تاریخ' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  date?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس نوع (receipt/payment)' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  type?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس وضعیت' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  status?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس توضیحات' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  description?: FilterConditionDto[];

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

  @ApiPropertyOptional({ example: 'createdAt', description: 'فیلد مرتب‌سازی' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({ example: 'DESC', enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}