import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BankTransaction } from '../entities/bank-transaction.entity';
import { BankAccount } from '../entities/bank-account.entity';
import {
  CreateBankTransactionDto,
  BankTransactionType,
} from '../dto/create-bank-transaction.dto';
import { UpdateBankTransactionDto } from '../dto/update-bank-transaction.dto';
import { BankTransactionFiltersDto } from '../dto/bank-transaction-filters.dto';
import { BankAccountsService } from './bank-accounts.service';
import { BankTransactionFilterService } from './bank-transaction-filter.service';
import { BankStatementFiltersDto } from '../dto/bank-statement-filters.dto';

@Injectable()
export class BankTransactionsService {
  constructor(
    @InjectRepository(BankTransaction)
    private bankTransactionRepository: Repository<BankTransaction>,
    private bankAccountsService: BankAccountsService,
    private dataSource: DataSource,

    private filterService: BankTransactionFilterService,
  ) {}

  async create(
    createDto: CreateBankTransactionDto,
    companyId: string,
    userId: string,
  ): Promise<BankTransaction> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verify bank account exists
      const bankAccount = await this.bankAccountsService.findOne(
        createDto.bank_account_id,
        companyId,
      );

      // Calculate balance change
      let balanceChange = 0;
      switch (createDto.type) {
        case BankTransactionType.DEPOSIT:
        case BankTransactionType.INTEREST:
          balanceChange = createDto.amount;
          break;
        case BankTransactionType.WITHDRAW:
        case BankTransactionType.TRANSFER:
        case BankTransactionType.FEE:
          balanceChange = -createDto.amount;
          break;
      }

      // Check sufficient balance for withdrawals
      if (
        balanceChange < 0 &&
        bankAccount.current_balance + balanceChange < 0
      ) {
        throw new BadRequestException(
          'Insufficient balance for this transaction',
        );
      }

      const transaction = this.bankTransactionRepository.create({
        ...createDto,
        company_id: companyId,
        created_by: userId,
        is_enabled: true,
      });

      const savedTransaction = await queryRunner.manager.save(transaction);

      // Update bank account balance
      await this.bankAccountsService.updateBalance(
        createDto.bank_account_id,
        balanceChange,
        companyId,
        userId,
      );

      await queryRunner.commitTransaction();
      return this.findOne(savedTransaction.id, companyId);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async findAllFiltered(
    companyId: string,
    filtersDto: BankTransactionFiltersDto,
    fiscalId:string
  ): Promise<{
    items: BankTransaction[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const qb =
    this.bankTransactionRepository.createQueryBuilder('bankTransaction');

    this.filterService.applyFilters(qb, filtersDto, companyId,fiscalId);

    const sortBy = filtersDto.sortBy || 'date';
    const sortOrder = filtersDto.sortOrder || 'DESC';
    qb.orderBy(`bankTransaction.${sortBy}`, sortOrder);

    const page = filtersDto.page || 1;
    const limit = filtersDto.limit || 20;
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, companyId: string): Promise<BankTransaction> {
    const transaction = await this.bankTransactionRepository
      .createQueryBuilder('bt')
      .innerJoinAndSelect('bt.bankAccount', 'ba')
      .where('bt.id = :id', { id })
      .andWhere('ba.company_id = :companyId', { companyId })
      .andWhere('bt.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!transaction) {
      throw new NotFoundException('Bank transaction not found');
    }

    return transaction;
  }

  async findByReference(
    referenceType: string,
    referenceId: string,
    companyId: string,
  ): Promise<BankTransaction[]> {
    return this.bankTransactionRepository
      .createQueryBuilder('bt')
      .innerJoin('bt.bankAccount', 'ba', 'ba.company_id = :companyId', {
        companyId,
      })
      .where('bt.reference_type = :referenceType', { referenceType })
      .andWhere('bt.reference_id = :referenceId', { referenceId })
      .andWhere('bt.is_enabled = :enabled', { enabled: true })
      .orderBy('bt.date', 'DESC')
      .getMany();
  }

  // در BankTransactionsService
// bank-transactions.service.ts
async getAccountStatement(
  companyId: string,
  filters: BankStatementFiltersDto,
  fiscalId:string
): Promise<{
  bank_account_id: string;
  opening_balance: number;
  closing_balance: number;
  items: BankStatementItem[];
  total_credit:number;
  total_debit:number;
  pagination: {
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    has_next_page: boolean;
    has_previous_page: boolean;
  };
}> {
  // بررسی وجود حساب
  await this.bankAccountsService.findOne(filters.bank_account_id, companyId);

  // تنظیم مقادیر پیش‌فرض
  const page = filters.page || 1;
  const pageSize = filters.page_size || 20;

  const query = `
    SELECT * FROM get_bank_statement($1, $2, $3, $4, $5,$6)
  `;
  
  const raw = await this.dataSource.query(query, [
    filters.bank_account_id,
    filters.start_date,
    filters.end_date,
    fiscalId,
    page,
    pageSize,
  ]);

  const result = raw[0]?.get_bank_statement;
  const parsed = typeof result === 'string' ? JSON.parse(result) : result;

  if (!parsed.success) {
    throw new BadRequestException(parsed.message || 'خطا در دریافت گزارش');
  }

  return {
    bank_account_id: parsed.bank_account_id,
    opening_balance: parsed.opening_balance,
    closing_balance: parsed.closing_balance,
    total_credit :parsed.total_credit,
    total_debit :parsed.total_debit,
    items: parsed.items || [],
    pagination: parsed.pagination || {
      page: page,
      page_size: pageSize,
      total_count: 0,
      total_pages: 0,
      has_next_page: false,
      has_previous_page: false,
    },
  };
}

private async calculateOpeningBalance(accountId: string, startDate: string): Promise<number> {
  const result = await this.bankTransactionRepository
    .createQueryBuilder('bt')
    .select('SUM(CASE WHEN bt.type IN (:...depositTypes) THEN bt.amount ELSE -bt.amount END)', 'balance')
    .setParameter('depositTypes', ['deposit', 'interest'])
    .where('bt.bank_account_id = :accountId', { accountId })
    .andWhere('bt.date < :startDate', { startDate })
    .andWhere('bt.is_enabled = :enabled', { enabled: true })
    .getRawOne();

  return +(result?.balance ?? 0);
}

  
}
export interface BankStatementItem {
  date: Date;
  description: string | null;
  debit: string;
  credit: string;
  balance: number;
  reference_type: string | null;
  journal_entry_number: string | null;
}