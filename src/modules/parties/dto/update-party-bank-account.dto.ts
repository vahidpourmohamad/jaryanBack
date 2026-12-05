import { PartialType } from '@nestjs/swagger';
import { CreatePartyBankAccountDto } from './create-party-bank-account.dto';

export class UpdatePartyBankAccountDto extends PartialType(CreatePartyBankAccountDto) {}