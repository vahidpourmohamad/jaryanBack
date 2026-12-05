import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankAccountsService } from './services/bank-accounts.service';
import { BankTransactionsService } from './services/bank-transactions.service';
import { ChequesService } from './services/cheques.service';
import { CashboxesService } from './services/cashboxes.service';
import { BankAccountsController } from './controllers/bank-accounts.controller';
import { BankTransactionsController } from './controllers/bank-transactions.controller';
import { ChequesController } from './controllers/cheques.controller';
import { CashboxesController } from './controllers/cashboxes.controller';
import { BankAccount } from './entities/bank-account.entity';
import { BankTransaction } from './entities/bank-transaction.entity';
import { Cheque } from './entities/cheque.entity';
import { Cashbox } from './entities/cashbox.entity';
import { ChequeFilterService } from './services/cheque-filter.service';
import { BankTransferController } from './controllers/bank-transfer.controller';
import { BankTransfersService } from './services/bank-transfer.service';
import { BankTransactionFilterService } from './services/bank-transaction-filter.service';
import { BankTransfer } from './entities/bank-transfer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BankAccount, BankTransaction, Cheque, Cashbox,BankTransfer])],
  controllers: [
    BankAccountsController,
    BankTransactionsController,
    ChequesController,
    CashboxesController,BankTransferController
  ],
  providers: [
    BankAccountsService,
    BankTransactionsService,
    ChequesService,
    CashboxesService,
  ChequeFilterService,BankTransfersService,BankTransactionFilterService
  ],
  exports: [
    BankAccountsService,
    BankTransactionsService,
    ChequesService,
    CashboxesService,
    ChequeFilterService,BankTransfersService,BankTransactionFilterService
  ],
})
export class BankingModule {}