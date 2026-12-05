import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { AccountType } from './entities/account-type.entity';
import { Account } from './entities/account.entity';
import { AccountTafzilRule } from './entities/account-tafzil-rule.entity';
import { JournalEntry } from './entities/journal-entry.entity';
import { JournalItem } from './entities/journal-item.entity';
import { JournalItemTafzil } from './entities/journal-item-tafzil.entity';
import { FiscalPeriod } from './entities/fiscal-period.entity';
import { TafzilType } from './entities/tafzil-type.entity';
import { Tafzil } from './entities/tafzil.entity';
import { AccountSetting } from './entities/account-setting.entity';
import { Accrual } from './entities/accrual.entity';
import { AccrualSchedule } from './entities/accrual-schedule.entity';

// Services
import { AccountsService } from './services/accounts.service';
import { JournalService } from './services/journal.service';
import { FiscalPeriodsService } from './services/fiscal-periods.service';
import { TafzilsService } from './services/tafzils.service';
import { AccrualsService } from './services/accruals.service';
import { ReportsService } from './services/reports.service';
import { DatabaseFunctionsService } from './services/database-functions.service';

// Controllers
import { AccountsController } from './controllers/accounts.controller';
import { JournalController } from './controllers/journal.controller';
import { FiscalPeriodsController } from './controllers/fiscal-periods.controller';
import { TafzilsController } from './controllers/tafzils.controller';
import { AccrualsController } from './controllers/accruals.controller';
import { ReportsController } from './controllers/reports.controller';
import { JournalFilterService } from './services/journal-filter.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AccountType,
      Account,
      AccountTafzilRule,
      JournalEntry,
      JournalItem,
      JournalItemTafzil,
      FiscalPeriod,
      TafzilType,
      Tafzil,
      AccountSetting,
      Accrual,
      AccrualSchedule,
    ]),
  ],
  controllers: [
    AccountsController,
    JournalController,
    FiscalPeriodsController,
    TafzilsController,
    AccrualsController,
    ReportsController,
  ],
  providers: [
    AccountsService,
    JournalService,
    FiscalPeriodsService,
    TafzilsService,
    AccrualsService,
    ReportsService,
    DatabaseFunctionsService,
    JournalFilterService
  ],
  exports: [
    AccountsService,
    JournalService,
    DatabaseFunctionsService,
    JournalFilterService
  ],
})
export class AccountingModule {}