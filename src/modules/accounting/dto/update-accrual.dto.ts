import { PartialType } from '@nestjs/swagger';
import { CreateAccrualDto } from './create-accrual.dto';

export class UpdateAccrualDto extends PartialType(CreateAccrualDto) {}