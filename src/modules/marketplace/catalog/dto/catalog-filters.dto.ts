import { IsOptional, IsString, IsUUID, IsInt, Min, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class CatalogFiltersDto {
  @IsOptional() @IsString()
  q?: string;

  @IsOptional() @IsUUID()
  category_id?: string;

  @IsOptional() @IsUUID()
  distributor_id?: string;

  @IsOptional() @IsBoolean() @Type(() => Boolean)
  only_in_stock?: boolean;

  @IsOptional() @IsBoolean() @Type(() => Boolean)
  only_returnable?: boolean;

  @IsOptional() @IsBoolean() @Type(() => Boolean)
  only_promo?: boolean;

  @IsOptional() @IsInt() @Min(1) @Type(() => Number)
  page?: number = 1;

  @IsOptional() @IsInt() @Min(1) @Type(() => Number)
  limit?: number = 20;
}