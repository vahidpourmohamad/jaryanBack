// src/modules/cheques/dto/cheque-filters.dto.ts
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

export class ChequeFiltersDto {
  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس شماره چک' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  chequeNumber?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس شماره صیاد' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  sayyadNumber?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس نام بانک' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  bankName?: FilterConditionDto[];


    @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس نام بانک' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  bank_account_id?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس مبلغ' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  amount?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس تاریخ صدور' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  issueDate?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس تاریخ سررسید' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  dueDate?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس دهنده چک' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  payerName?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس گیرنده چک' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  receiverName?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس وضعیت' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  status?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس شماره سند حسابداری' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  journalEntryNumber?: FilterConditionDto[];

  @ApiPropertyOptional({ type: [FilterConditionDto], description: 'فیلتر بر اساس شماره سند پرداخت' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FilterConditionDto)
  paymentNumber?: FilterConditionDto[];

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