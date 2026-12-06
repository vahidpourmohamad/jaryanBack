// src/modules/global-catalog/dto/update-global-product-category.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateGlobalProductCategoryDto } from './create-global-product-category.dto';
export class UpdateGlobalProductCategoryDto extends PartialType(CreateGlobalProductCategoryDto) {}