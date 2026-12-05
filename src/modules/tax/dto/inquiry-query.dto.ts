// src/modules/tax/dto/inquiry-query.dto.ts
import { IsArray, IsOptional, IsString, IsNumber, Min, Max, IsEnum } from 'class-validator';
import { InquiryStatus } from './inquiry-response.dto';

export class InquiryByReferenceQueryDto {
  @IsArray()
  @IsString({ each: true })
  referenceIds: string[];

  @IsOptional()
  @IsString()
  start?: string;

  @IsOptional()
  @IsString()
  end?: string;
}

export class InquiryByUidQueryDto {
  @IsArray()
  @IsString({ each: true })
  uidList: string[];

  @IsString()
  fiscalId: string;

  @IsOptional()
  @IsString()
  start?: string;

  @IsOptional()
  @IsString()
  end?: string;
}

export class InquiryTimeRangeQueryDto {
  @IsString()
  start: string;

  @IsString()
  end: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  pageNumber?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  pageSize?: number = 10;

  @IsOptional()
  @IsEnum(InquiryStatus)
  status?: InquiryStatus;
}

export class InvoiceStatusQueryDto {
  @IsArray()
  @IsString({ each: true })
  taxIds: string[];
}