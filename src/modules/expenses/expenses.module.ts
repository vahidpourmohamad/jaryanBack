import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpensesService } from './services/expenses.service';

import { ExpensesController } from './controllers/expenses.controller';

import { Expense } from './entities/expense.entity';
import { PaymentItem } from '../payments/entities/payment-item.entity';
import { ExpenseItem } from './entities/expense-items.entity';
import { expenseFilterService } from './services/expense_filter.service';


@Module({
  imports: [TypeOrmModule.forFeature([Expense,PaymentItem,ExpenseItem])],
  controllers: [ExpensesController ],
  providers: [ExpensesService ,expenseFilterService],
  exports: [ExpensesService],
})
export class ExpensesModule {}