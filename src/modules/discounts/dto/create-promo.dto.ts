import { IsString, IsOptional, IsNumber, IsBoolean, IsDateString, IsIn, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePromoDto {
  @ApiProperty({ example: 'جشنواره یلدا' })
  @IsString()
  name: string;

  @ApiProperty({ example: '2025-12-20' })
  @IsDateString()
  start_date: string;

  @ApiProperty({ example: '2025-12-23' })
  @IsDateString()
  end_date: string;

  @ApiPropertyOptional({
    enum: ['clearance', 'festival', 'balanced', 'near_expiry', 'slow_movers', 'high_margin', 'bestsellers'],
    default: 'festival',
  })
  @IsOptional()
  @IsString()
  @IsIn(['clearance', 'festival', 'balanced', 'near_expiry', 'slow_movers', 'high_margin', 'bestsellers'])
  preset?: string;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0) @Max(100)
  budget_percent?: number;

  @ApiPropertyOptional({ default: false, description: 'بلافاصله فعال شود' })
  @IsOptional()
  @IsBoolean()
  activate?: boolean;
}