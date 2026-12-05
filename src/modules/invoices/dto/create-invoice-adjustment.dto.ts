import {
  IsUUID,
  IsEnum,
  IsOptional,
  IsString,
  IsNumber,
  Min,
  IsBoolean,
} from 'class-validator';
import { AdjustmentType } from '../entities/invoice-adjustment.entity';

export class CreateInvoiceAdjustmentDto {
  @IsUUID()
  company_id: string;

  @IsUUID()
  invoice_id: string;

  @IsUUID()
  @IsOptional()
  fiscal_period_id?: string;

  @IsEnum(AdjustmentType)
  type: AdjustmentType;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @Min(1)
  amount: number;

  @IsUUID()
  @IsOptional()
  account_id?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean;
}