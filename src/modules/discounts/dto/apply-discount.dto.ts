import { IsString, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApplyDiscountDto {
  @ApiProperty({ format: 'uuid' })
  @IsString()
  product_id: string;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @Min(0.0001)
  quantity: number;

  @ApiProperty({ example: 150000, description: 'قیمت واحد (ریال)' })
  @IsNumber()
  @Min(1)
  unit_price: number;

  @ApiPropertyOptional({ format: 'uuid', description: 'شناسه فاکتور (برای POS)' })
  @IsOptional()
  @IsString()
  invoice_id?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'شناسه ردیف فاکتور (idempotency)' })
  @IsOptional()
  @IsString()
  invoice_item_id?: string;

  @ApiPropertyOptional({ example: '2025-12-16' })
  @IsOptional()
  @IsDateString()
  date?: string;
}