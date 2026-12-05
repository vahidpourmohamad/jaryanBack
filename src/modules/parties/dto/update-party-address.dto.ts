import { PartialType } from '@nestjs/swagger';
import { CreatePartyAddressDto } from './create-party-address.dto';

export class UpdatePartyAddressDto extends PartialType(CreatePartyAddressDto) {}