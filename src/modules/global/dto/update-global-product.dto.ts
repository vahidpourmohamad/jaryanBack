// src/modules/global-catalog/dto/update-global-product.dto.ts

import { PartialType } from '@nestjs/swagger';
import { CreateGlobalProductDto } from './create-global-product.dto';

/** DTO ویرایش محصول گلوبال — همه فیلدها اختیاری. */
export class UpdateGlobalProductDto extends PartialType(CreateGlobalProductDto) {}