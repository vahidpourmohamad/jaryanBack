// src/modules/global-catalog/dto/update-global-manufacturer.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateGlobalManufacturerDto } from './create-global-manufacturer.dto';
export class UpdateGlobalManufacturerDto extends PartialType(CreateGlobalManufacturerDto) {}