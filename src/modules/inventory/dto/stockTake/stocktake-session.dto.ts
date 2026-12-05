import { IsUUID, IsOptional, IsString, IsIn, IsArray, ValidateNested, IsNumber, IsBoolean, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateStocktakeSessionDto {
  @IsUUID()
  warehouse_id: string;

  @IsOptional()
  @IsUUID()
  category_id?: string;

  @IsOptional()
  @IsIn(['batch', 'freeScan'])
  mode?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateSessionItemDto {
  @IsUUID()
  product_id: string;

  @IsOptional()
  @IsNumber()
  counted_quantity?: number;

  @IsOptional()
  @IsBoolean()
  is_skipped?: boolean;

  @IsOptional()
  @IsBoolean()
  is_not_found?: boolean;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class FinalizeStocktakeDto {
  @IsUUID()
  session_id: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
export class AddSessionItemDto {
  @IsUUID()
  product_id: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  counted_quantity?: number;

  @IsOptional()
  @IsBoolean()
  is_not_found?: boolean;

  @IsOptional()
  @IsBoolean()
  is_skipped?: boolean;

  @IsOptional()
  @IsString()
  reason?: string;
}