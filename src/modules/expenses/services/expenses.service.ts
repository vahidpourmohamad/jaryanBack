import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Expense } from '../entities/expense.entity';
import { ExpenseItem } from '../../Expenses/entities/expense-items.entity';

import { ExpenseType, CreateExpenseDto, ExpenseStatus } from '../dto/create-expense.dto';

import { ExpenseFiltersDto } from '../dto/expense-filters.dto';
import { UpdateExpenseDto } from '../dto/update-expense.dto';
import { expenseFilterService } from './expense_filter.service';
import { PaymentItem } from 'src/modules/payments/entities/payment-item.entity';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private expenseRepository: Repository<Expense>,
    @InjectRepository(PaymentItem)
    private paymentItemRepository: Repository<PaymentItem>,
    @InjectRepository(ExpenseItem)
    private expenseItemRepository: Repository<ExpenseItem>,
    private dataSource: DataSource,
    private expenseFilterService: expenseFilterService,
  ) {}

  // ==================== ایجاد پرداخت جدید ====================
  async create(
    createDto: CreateExpenseDto,
    companyId: string,
    userId: string,
  ): Promise<any> {
    // آماده سازی داده برای تابع دیتابیس
    const ExpenseData = {
      company_id: companyId,

      type: createDto.expense_type,
      amount: createDto.amount,
      expense_date: createDto.expense_date,
      expense_number: createDto.expense_number,
      description: createDto.description,
      expense_type :createDto.expense_type,

      created_by: userId,
      expense_items: createDto.expense_items.map((item) => ({
        account_id: item.account_id,
        account_name: item.account_name,
        account_code: item.account_code,
        amount: item.amount,
        description: item.description,
        tafzil_code: item.tafzil_code,
        fisical_period_id: item.fisical_period_id,
      })),
      payment_items: createDto.payment_items.map((item) => ({
        type: item.type,
        amount: item.amount,
        date: item.date || createDto.expense_date,
        description: item.description,
        // بانک
        bank_account_id: item.bank_account_id,
        transaction_id: item.transaction_id,
        transaction_fee: item.transaction_fee,
        // چک جدید
        new_cheque_number: item.new_cheque_number,
        new_cheque_sayyad_number: item.new_cheque_sayyad_number,
        new_cheque_bank_name: item.new_cheque_bank_name,
        new_cheque_bank_account_id: item.new_cheque_bank_account_id,
        new_cheque_due_date: item.new_cheque_due_date,
        new_cheque_payer_name: item.new_cheque_payer_name,
        new_cheque_payer_national_id: item.new_cheque_payer_national_id,
        new_cheque_receiver_name: item.new_cheque_receiver_name,
        new_cheque_receiver_national_id: item.new_cheque_receiver_national_id,
        // خرج چک
        existing_cheque_id: item.existing_cheque_id,
        // شخص دیگر
        third_party_id: item.third_party_id,
        third_party_name: item.third_party_name,
      })),
    };

    // فراخوانی تابع دیتابیس
    const result = await this.dataSource.query(
      `SELECT process_Expense($1) as result`,
      [ExpenseData],
    );

    const response = result[0]?.result;

    if (!response?.success) {
      throw new BadRequestException(response?.message || 'خطا در ثبت پرداخت');
    }

    // بازگرداندن نتیجه کامل شامل Expense_id و journal_entry_id
    return response;
  }
  async updateExpense(
    id: string,
    updateDto: UpdateExpenseDto,
    companyId: string,
    userId: string,
  ): Promise<any> {
    // بررسی وجود پرداخت
    const existingExpense = await this.findOne(id, companyId);

    // آماده‌سازی داده جدید
    const newExpenseData = {
      company_id: companyId,

      type: updateDto.expense_type,
      amount: updateDto.amount,
      expense_date: updateDto.expense_date,
      expense_number: updateDto.expense_number,
      description: updateDto.description,

      created_by: userId,
      expense_items:
        updateDto.expense_items.map((item) => ({
          account_id: item.account_id,
          account_name: item.account_name,
          account_code: item.account_code,
          amount: item.amount,
          description: item.description,
          tafzil_code: item.tafzil_code,
          fisical_period_id: item.fisical_period_id,
        })) || [],
      payment_items:
        updateDto.payment_items.map((item) => ({
          type: item.type,
          amount: item.amount,
          date: item.date || updateDto.expense_date,
          description: item.description,
          // بانک
          bank_account_id: item.bank_account_id,
          transaction_id: item.transaction_id,
          transaction_fee: item.transaction_fee,
          // چک جدید
          new_cheque_number: item.new_cheque_number,
          new_cheque_sayyad_number: item.new_cheque_sayyad_number,
          new_cheque_bank_name: item.new_cheque_bank_name,
          new_cheque_bank_account_id: item.new_cheque_bank_account_id,
          new_cheque_due_date: item.new_cheque_due_date,
          new_cheque_payer_name: item.new_cheque_payer_name,
          new_cheque_payer_national_id: item.new_cheque_payer_national_id,
          new_cheque_receiver_name: item.new_cheque_receiver_name,
          new_cheque_receiver_national_id: item.new_cheque_receiver_national_id,
          // خرج چک
          existing_cheque_id: item.existing_cheque_id,
          // شخص دیگر
          third_party_id: item.third_party_id,
          third_party_name: item.third_party_name,
        })) || [],
    };

    // فراخوانی تابع دیتابیس
    const result = await this.dataSource.query(
      `SELECT update_Expense_v2($1, $2, $3) as result`,
      [id, newExpenseData, userId],
    );

    const response = result[0]?.result;

    if (!response?.success) {
      throw new BadRequestException(
        response?.message || 'خطا در ویرایش پرداخت',
      );
    }

    return {
      oldExpenseId: response.old_Expense_id,
      newExpenseId: response.new_Expense_id,
      oldJournalEntryId: response.old_journal_entry_id,
      newJournalEntryId: response.new_journal_entry_id,
      entryNumber: response.entry_number,
      ExpenseNumber: response.Expense_number,
      items: response.items,
      message: response.message,
    };
  }

  async findAll(
    companyId: string,
    filtersDto: ExpenseFiltersDto,
    fiscalId:string
  ): Promise<{
    items: Expense[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // ایجاد QueryBuilder
    const queryBuilder = this.expenseRepository
      .createQueryBuilder('expense');
     

    // اعمال فیلترهای داینامیک
    this.expenseFilterService.applyFilters(queryBuilder, filtersDto, companyId,   fiscalId);

    // مرتب‌سازی
    const sortBy = filtersDto.sortBy || 'created_at';
    const sortOrder = filtersDto.sortOrder || 'DESC';

    queryBuilder.orderBy(sortBy, sortOrder);

    // صفحه‌بندی
    const page = filtersDto.page || 1;
    const limit = filtersDto.limit || 20;
    queryBuilder.skip((page - 1) * limit).take(limit);

    // دریافت نتایج
    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }


   // ==================== لغو پرداخت ====================
    async cancel(id: string, companyId: string, userId: string, reason?: string): Promise<any> {
      const expense = await this.findOne(id, companyId);
  
      if (expense.status !== ExpenseStatus.COMPLETED) {
        throw new BadRequestException('Only completed expense can be cancelled');
      }
  
      const result = await this.dataSource.query(
        `SELECT cancel_expense($1, $2, $3) as result`,
        [id, userId, reason],
      );
  
      const response = result[0]?.result;
      
      if (!response?.success) {
        throw new BadRequestException(response?.message || 'خطا در لغو پرداخت');
      }
  
      return {
        expenseId: response.payment_id,
        reverseJournalEntryId: response.reverse_journal_entry_id,
        message: response.message,
      };
    }
  
    // ==================== تکمیل پرداخت ====================
    async complete(id: string, companyId: string, userId: string): Promise<Expense> {
      const expense = await this.findOne(id, companyId);
  
      if (expense.status !== ExpenseStatus.PENDING) {
        throw new BadRequestException('Only pending expense can be completed');
      }
  
      await this.expenseRepository.update(id, {
        status: ExpenseStatus.COMPLETED,
        updated_by: userId,
        updated_at: new Date(),
      });
  
      return this.findOne(id, companyId);
    }
  
  // ==================== دریافت یک پرداخت ====================
  async findOne(id: string, companyId: string): Promise<Expense> {
    const Expense = await this.expenseRepository
      .createQueryBuilder('p')
      .where('p.id = :id', { id })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!Expense) {
      throw new NotFoundException('Expense not found');
    }

    return Expense;
  }
  async findOneByjournalEntryId(
    journal_entry_Id: string,
    companyId: string,
  ): Promise<Expense> {
    const Expense = await this.expenseRepository
      .createQueryBuilder('p')
      .where('p.journal_entry_Id = :journal_entry_Id', { journal_entry_Id })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!Expense) {
      throw new NotFoundException('Expense not found');
    }

    return Expense;
  }
  async findExpenseItemsByExpenseId(
    Expense_id: string,
    companyId: string,
  ): Promise<ExpenseItem[]> {
    const ExpenseItems = await this.expenseItemRepository
      .createQueryBuilder('p')
      .where('p.expense_id = :expense_id', { expense_id: Expense_id })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getMany();

    if (!ExpenseItems) {
      throw new NotFoundException('Expense not found');
    }

    return ExpenseItems;
  }
    async findPaymentItemsByExpenseId(
    Expense_id: string,
    companyId: string,
  ): Promise<PaymentItem[]> {
    const ExpenseItems = await this.paymentItemRepository
      .createQueryBuilder('p')
      .where('p.payment_id = :Expense_id', { Expense_id: Expense_id })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getMany();

    if (!ExpenseItems) {
      throw new NotFoundException('Expense not found');
    }

    return ExpenseItems;
  }



  async deleteExpensePhysical(
    id: string,
    companyId: string,
    userId: string,
  ): Promise<any> {
    // بررسی وجود پرداخت
    const Expense = await this.findOne(id, companyId);

    // فراخوانی تابع دیتابیس
    const result = await this.dataSource.query(
      `SELECT delete_Expense_physical($1, $2) as result`,
      [id, userId],
    );

    const response = result[0]?.result;

    if (!response?.success) {
 
      throw new BadRequestException(response?.message || 'خطا در حذف پرداخت');
    }

    return {
      deletedExpenseId: response.deleted_Expense_id,
      deletedJournalEntryId: response.deleted_journal_entry_id,
      message: response.message,
    };
  }
  // ==================== دریافت تاریخچه ویرایش‌های یک پرداخت ====================
}
