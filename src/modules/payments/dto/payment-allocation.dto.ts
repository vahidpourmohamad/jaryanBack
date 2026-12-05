import { IsUUID, IsNumber, IsPositive, IsOptional, IsString, IsEnum, ValidateNested, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export enum AllocationReferenceType {
  SALES_INVOICE = 'sales_invoice',
  PURCHASE_INVOICE = 'purchase_invoice',
  EXPENSE = 'expense',
  OTHER = 'other',
}

export class CreatePaymentAllocationDto {
  @ApiProperty()
  @IsUUID()
  payment_id: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  payment_item_id?: string;

  @ApiProperty({ enum: AllocationReferenceType })
  @IsEnum(AllocationReferenceType)
  reference_type: AllocationReferenceType;

  @ApiProperty()
  @IsUUID()
  reference_id: string;

  @ApiProperty()
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class BulkPaymentAllocationDto {
  @ApiProperty({ type: [CreatePaymentAllocationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePaymentAllocationDto)
  allocations: CreatePaymentAllocationDto[];
}