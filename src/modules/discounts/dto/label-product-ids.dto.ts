// src/modules/discounts/dto/label-product-ids.dto.ts
import { IsArray, IsUUID, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LabelProductIdsDto {
  @ApiProperty({
    type: [String],
    description: 'لیست شناسه کالاها (UUID)',
    example: ['11111111-1111-1111-1111-111111111111'],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'حداقل یک کالا باید انتخاب شود' })
  @ArrayMaxSize(500, { message: 'حداکثر ۵۰۰ کالا در یک درخواست' })
  @IsUUID('4', { each: true, message: 'شناسه کالا معتبر نیست' })
  product_ids: string[];
}