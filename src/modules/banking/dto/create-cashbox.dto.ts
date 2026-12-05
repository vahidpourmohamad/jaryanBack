import { IsString, IsOptional, IsUUID, IsNumber, Min, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCashboxDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  opening_balance?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  cashier_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
  
   @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  tafzil_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tafzil_code?: string;
}