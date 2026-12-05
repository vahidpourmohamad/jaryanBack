import { IsString, IsOptional, IsUUID, IsNumber, Min, IsDateString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AccrualType {
  ACCRUED_REVENUE = 'accrued_revenue',
  ACCRUED_EXPENSE = 'accrued_expense',
  DEFERRED_REVENUE = 'deferred_revenue',
  PREPAID_EXPENSE = 'prepaid_expense',
}

export class CreateAccrualDto {
  @ApiProperty({ enum: AccrualType })
  @IsEnum(AccrualType)
  type: AccrualType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reference_type?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  reference_id?: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  total_amount: number;

  @ApiProperty()
  @IsDateString()
  start_date: string;

  @ApiProperty()
  @IsDateString()
  end_date: string;

  @ApiProperty()
  @IsUUID()
  account_id: string;

  @ApiProperty()
  @IsUUID()
  offset_account_id: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}