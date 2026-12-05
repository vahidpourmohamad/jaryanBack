import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsIn, IsUUID, IsNumber, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreatePartyDto } from './create-party.dto';

export class UpdatePartyDto extends PartialType(CreatePartyDto) {
  // فیلدهای جدید برای تغییر مانده اولیه
  @ApiPropertyOptional({ enum: ['receivable', 'payable'] })
  @IsOptional()
  @IsIn(['receivable', 'payable'])
  balance_type?: string;

  @ApiPropertyOptional({ description: 'مبلغ جدید مانده اولیه' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  opening_amount?: number;

  @ApiPropertyOptional({ enum: ['capital', 'retained_earnings'] })
  @IsOptional()
  @IsIn(['capital', 'retained_earnings'])
  contra_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  fiscal_period_id?: string;
}