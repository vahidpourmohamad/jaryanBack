import { IsUUID, IsOptional } from 'class-validator';

export class StocktakeItemsQueryDto {
  @IsUUID()
  warehouse_id: string;

  @IsOptional()
  @IsUUID()
  category_id?: string;
}