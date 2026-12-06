// src/modules/global-catalog/dto/barcode-search.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

/** DTO جستجوی محصول با بارکد (GS1 یا ملی یا کارتن). */
export class BarcodeSearchDto {
  @ApiProperty({ description: 'مقدار بارکد اسکن‌شده', example: '6260000000001' })
  @IsString()
  @MaxLength(14)
  barcode: string;
}