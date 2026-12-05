import { IsString, IsOptional, IsUUID, IsNumber, Min, IsDateString, IsEnum, IsPositive } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum BankTransactionType {
  DEPOSIT = 'deposit',
  WITHDRAW = 'withdraw',
  TRANSFER = 'transfer',
  FEE = 'fee',
  INTEREST = 'interest',
}

export class CreateBankTransactionDto {
  @ApiProperty()
  @IsUUID()
  bank_account_id: string;

  @ApiProperty({ enum: BankTransactionType })
  @IsEnum(BankTransactionType)
  type: BankTransactionType;

  @ApiProperty()
  @IsNumber()
  @IsPositive()
  @Min(0.01)
  amount: number;

  @ApiProperty()
  @IsDateString()
  date: string;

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
  transaction_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}