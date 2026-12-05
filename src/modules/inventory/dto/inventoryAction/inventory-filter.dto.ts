import { IsOptional, IsUUID, IsDateString, IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class InventoryFilterDto {
  @IsOptional()
  @IsUUID('4')
  product_id?: string;

  @IsOptional()
  @IsUUID('4')
  warehouse_id?: string;

  @IsOptional()
  @IsDateString()
  from_date?: string;

  @IsOptional()
  @IsDateString()
  to_date?: string;

  @IsOptional()
  @IsString()
  type?: string; // in, out, transfer, adjustment

  @IsOptional()
  @IsString()
  reference_type?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  sort_by?: string = 'transaction_date';

  @IsOptional()
  @IsString()
  sort_order?: 'ASC' | 'DESC' = 'DESC';
}