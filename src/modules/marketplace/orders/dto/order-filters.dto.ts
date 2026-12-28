import { IsOptional, IsString, IsUUID, IsInt, Min, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class OrderFiltersDto {
  @IsOptional() @IsIn([
    'draft', 'submitted', 'under_review', 'confirmed', 'rejected',
    'shipped', 'partially_delivered', 'delivered', 'cancelled',
  ])
  status?: string;

  @IsOptional() @IsUUID()
  distributor_id?: string;

  @IsOptional() @IsInt() @Min(1) @Type(() => Number)
  page?: number = 1;

  @IsOptional() @IsInt() @Min(1) @Type(() => Number)
  limit?: number = 20;

  @IsOptional() @IsString()
  sortBy?: string = 'created_at';

  @IsOptional() @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}