import { IsNumber, IsOptional, IsBoolean, IsDateString, IsString, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SetProductDiscountDto {
  @ApiProperty({ description: 'شناسه کالا', format: 'uuid' })
  @IsString()
  product_id: string;

  @ApiProperty({ example: 15, description: 'درصد تخفیف (0 تا 100)' })
  @IsNumber()
  @Min(0) @Max(100)
  percent: number;

  @ApiPropertyOptional({ example: '2025-12-16' })
  @IsOptional()
  @IsDateString()
  starts_on?: string;

  @ApiPropertyOptional({ example: '2025-12-20' })
  @IsOptional()
  @IsDateString()
  ends_on?: string;

  @ApiPropertyOptional({ default: false, description: 'اجازه فروش زیر قیمت خرید' })
  @IsOptional()
  @IsBoolean()
  allow_below_cost?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}