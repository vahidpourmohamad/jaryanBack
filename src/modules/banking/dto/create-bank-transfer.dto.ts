import {
  IsUUID,
  IsInt,
  IsPositive,
  IsDateString,
  IsOptional,
  IsString,
  IsIn,
  IsBoolean,
} from 'class-validator';

export class CreateBankTransferDto {
  @IsUUID()
  company_id: string;

  @IsUUID()
  from_bank_account_id: string;

  @IsUUID()
  to_bank_account_id: string;

  @IsInt()
  @IsPositive()
  amount: number;

  @IsInt()
  @IsPositive()
  transfer_fee: number;

  @IsOptional()
  @IsString()
  reference: string;

  @IsDateString()
  transfer_date: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  transfer_number?: string;

  @IsOptional()
  @IsUUID()
  journal_entry_id?: string;

  @IsOptional()
  @IsString()
  journal_entry_number?: string;

  @IsOptional()
  @IsIn(['completed', 'cancelled'])
  status?: 'completed' | 'cancelled'; // defaults to 'completed' in DB



  

  @IsOptional()
  @IsUUID()
  fiscal_period_id?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  from_bank_name?: string;

  @IsOptional()
  @IsString()
  to_bank_name?: string;
}