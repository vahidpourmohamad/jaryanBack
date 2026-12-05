import { IsString, IsOptional, IsUUID, IsNumber, Min, IsDateString, IsEnum, IsPositive, IsNumberString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ChequeStatus {
  ISSUED = 'issued',
  RECEIVED = 'received',
  CLEARED = 'cleared',
  BOUNCED = 'bounced',
  CANCELLED = 'cancelled',
  PENDING = 'pending',
}

export class CreateChequeDto {
  @ApiProperty()
  @IsString()
  cheque_number: string;

  @ApiProperty()
  @IsString()
  bank_name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  bank_account_id?: string;

  @ApiProperty()
  @IsDateString()
  issue_date: string;

  @ApiProperty()
  @IsDateString()
  due_date: string;

  @ApiProperty()
  @IsNumberString()
  @IsPositive()
  amount: string;

  @ApiProperty()
  @IsUUID()
  payer_id: string;

  @ApiProperty()
  @IsUUID()
  receiver_id: string;

  @ApiPropertyOptional({ enum: ChequeStatus, default: 'pending' })
  @IsOptional()
  @IsEnum(ChequeStatus)
  status?: ChequeStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  reference_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}