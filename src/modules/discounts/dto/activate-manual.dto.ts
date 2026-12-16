import { IsString, IsNumber, IsOptional, IsBoolean, IsDateString, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ActivateManualDto {
  @ApiProperty({ format: 'uuid' })
  @IsString()
  product_id: string;

  @ApiProperty({ example: 15 })
  @IsNumber()
  @Min(0) @Max(100)
  percent: number;

  @ApiProperty({ example: '2025-12-16' })
  @IsDateString()
  start_date: string;

  @ApiProperty({ example: '2025-12-20' })
  @IsDateString()
  end_date: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  allow_below_cost?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}