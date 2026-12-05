import { PartialType } from '@nestjs/swagger';
import { CreateTafzilDto } from './create-tafzil.dto';

export class UpdateTafzilDto extends PartialType(CreateTafzilDto) {}