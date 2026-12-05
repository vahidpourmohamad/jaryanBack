import {
  IsUUID,
  IsOptional,
  IsString,
  IsNumber,
  Min,
  IsBoolean,
} from 'class-validator';

export class CreateInvoiceSalespersonDto {
  @IsUUID()
  company_id: string;

  @IsUUID()
  invoice_id: string;

  @IsUUID()
  @IsOptional()
  fiscal_period_id?: string;

  @IsUUID()
  party_id: string;

  @IsNumber()
  @Min(0)
  commission_amount: number;

  @IsNumber()
  @IsOptional()
  commission_percent?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean;
}