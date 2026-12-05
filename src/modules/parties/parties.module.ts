import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PartiesService } from './services/parties.service';
import { PartyAddressesService } from './services/party-addresses.service';
import { PartyBankAccountsService } from './services/party-bank-accounts.service';
import { PartiesController } from './controllers/parties.controller';
import { PartyAddressesController } from './controllers/party-addresses.controller';
import { PartyBankAccountsController } from './controllers/party-bank-accounts.controller';
import { Party } from './entities/party.entity';
import { PartyAddress } from './entities/party-address.entity';
import { PartyBankAccount } from './entities/party-bank-account.entity';
import { PartyFilterService } from './services/party-filter.service';

@Module({
  imports: [TypeOrmModule.forFeature([Party, PartyAddress, PartyBankAccount])],
  controllers: [
    PartiesController,
    PartyAddressesController,
    PartyBankAccountsController,
  ],
  providers: [
    PartiesService,
    PartyAddressesService,
    PartyBankAccountsService,
    PartyFilterService
  ],
  exports: [
    PartiesService,
    PartyAddressesService,
    PartyBankAccountsService,
    PartyFilterService
  ],
})
export class PartiesModule {}