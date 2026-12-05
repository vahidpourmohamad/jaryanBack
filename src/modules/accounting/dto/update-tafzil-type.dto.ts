import { PartialType } from '@nestjs/swagger';
import { CreateTafzilTypeDto } from './create-tafzil-type.dto';

export class UpdateTafzilTypeDto extends PartialType(CreateTafzilTypeDto) {}