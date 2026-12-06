// src/modules/global-catalog/dto/update-global-distributor.dto.ts

import { PartialType } from '@nestjs/swagger';
import { CreateGlobalDistributorDto } from './create-global-distributor.dto';

/** DTO ویرایش توزیع‌کننده — همه فیلدها اختیاری. */
export class UpdateGlobalDistributorDto extends PartialType(CreateGlobalDistributorDto) {}