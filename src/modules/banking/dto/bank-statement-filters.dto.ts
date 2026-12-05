// bank-statement-filters.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsDateString, IsOptional, IsInt, Min } from 'class-validator';

export class BankStatementFiltersDto {
  @ApiProperty({ description: 'Bank account ID' })
  @IsUUID()
  bank_account_id: string;

  @ApiProperty({ description: 'Start date', example: '2023-03-21' })
  @IsDateString()
  start_date: string;

  @ApiProperty({ description: 'End date', example: '2023-12-29' })
  @IsDateString()
  end_date: string;

  @ApiProperty({ 
    description: 'Page number', 
    default: 1,
    required: false 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ 
    description: 'Items per page', 
    default: 20,
    required: false 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  page_size?: number = 20;
}