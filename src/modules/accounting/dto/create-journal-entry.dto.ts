

// src/modules/accounting/dto/journal-item.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID, IsNumber, IsOptional, IsString, Min, ValidateIf, IsArray, ValidateNested, IsDateString, IsIn } from 'class-validator';

export class JournalItemDto {
  @ApiProperty({ description: 'شناسه حساب' })
  @IsUUID()
  account_id: string;

  @ApiPropertyOptional({ description: 'شناسه طرف حساب' })
  @IsOptional()
  @IsUUID()
  party_id?: string;

  @ApiPropertyOptional({ description: 'شناسه تفصیل' })
  @IsOptional()
  @IsUUID()
  tafzil_id?: string;

  @ApiProperty({ description: 'مبلغ بدهکار', default: 0 })
  @IsNumber()
  @Min(0)
  debit: number;

  @ApiProperty({ description: 'مبلغ بستانکار', default: 0 })
  @IsNumber()
  @Min(0)
  credit: number;

  @ApiPropertyOptional({ description: 'شرح ردیف' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateJournalEntryDto {

  @ApiProperty({ description: 'تاریخ سند', example: '2025-03-21' })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ description: 'شرح سند' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'شماره رفرنس' })
  @IsOptional()
  @IsString()
  notes?: string;


  @ApiPropertyOptional({ enum: ['draft', 'posted'], default: 'draft' })
  @IsOptional()
  @IsIn(['draft', 'posted'])
  status?: string;

  @ApiProperty({ description: 'ردیف‌های سند', type: [JournalItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JournalItemDto)
  items: JournalItemDto[];
}