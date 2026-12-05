import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { JournalEntry } from '../entities/journal-entry.entity';
import { JournalItem } from '../entities/journal-item.entity';
import { CreateJournalEntryDto } from '../dto/create-journal-entry.dto';
import { DatabaseFunctionsService } from './database-functions.service';
import { JournalFiltersDto } from '../dto/journal-filters.dto';
import { JournalFilterService } from './journal-filter.service';
import { UpdateJournalEntryDto } from '../dto/update-journal-entry.dto';
import { profitLossDto } from '../dto/profit-loss-dto';

@Injectable()
export class JournalService {
  constructor(
    @InjectRepository(JournalEntry)
    private journalEntryRepository: Repository<JournalEntry>,
    @InjectRepository(JournalItem)
    private journalItemRepository: Repository<JournalItem>,
    private dbFunctions: DatabaseFunctionsService,
    private journalFilterService: JournalFilterService,
    private dataSource: DataSource,
  ) {}

  async createOrUpdateJournalEntry(
    dto: CreateJournalEntryDto | UpdateJournalEntryDto,
    userId: string,
    companyId: string,
    fisicalPeriodId:string, 
    isUpdate: boolean = false,
  ): Promise<any> {
    // ساخت JSON ورودی تابع دیتابیس
    const payload = {
      company_id: companyId,
      user_id: userId,
      fiscal_period_id:fisicalPeriodId,
      date: dto.date,
      note:dto.notes,
      description: dto.description || '',
      items: dto.items.map((item) => ({
        account_id: item.account_id,
        party_id: item.party_id || null,
        tafzil_id: item.tafzil_id || null,
        debit: item.debit,
        credit: item.credit,
        description: item.description || '',
      })),
      status: dto.status || 'draft',
      entry_id: isUpdate ? (dto as UpdateJournalEntryDto).entry_id : null,
    };

    // فراخوانی تابع PostgreSQL
    const result = await this.dataSource.query(
      `SELECT process_journal_entry($1) as result`,
      [JSON.stringify(payload)],
    );

    const response = result[0]?.result;

    if (!response?.success) {
      throw new BadRequestException(
        response?.message || 'خطا در ثبت/ویرایش سند',
      );
    }

    return response; // شامل entry و success
  }
  
  async profitLoss( companyId: string,
    dto: profitLossDto,
  ): Promise<any> {

    // فراخوانی تابع PostgreSQL
    const result = await this.dataSource.query(
      `SELECT get_profit_loss($1,$2,$3) as result`,
      [companyId,dto.start_date,dto.end_date],
    );

    const response = result[0]?.result;

    if (!response?.success) {
      throw new BadRequestException(
        response?.message || 'خطا در ثبت/ویرایش سند',
      );
    }

    return response; // شامل entry و success
  }


  async getTrialBalanceTree(companyId: string, startDate: string, endDate: string): Promise<any> {
  const result = await this.dataSource.query(
    `SELECT get_trial_balance_tree($1, $2, $3) AS result`,
    [companyId, startDate, endDate],
  );
  const data = result[0]?.result;
  if (!data) throw new BadRequestException('خطا در تهیهٔ تراز آزمایشی');
  return data;
}

  /**
   * ترازنامه (ساده – فقط مجموع گروه‌های اصلی)
   */
  async getBalanceSheet(
    companyId: string,
    endDate: string,
  ): Promise<any> {
    if (!companyId || !endDate) {
      throw new BadRequestException('پارامترهای company_id, end_date الزامی هستند');
    }

    const result = await this.dataSource.query(
      `SELECT get_balance_sheet($1, $2) AS result`,
      [companyId, endDate],
    );
    const data = result[0]?.result;
    if (!data || data.success === false) {
      throw new BadRequestException(data?.message || 'خطا در تهیه ترازنامه');
    }
    return data;
  }

  /**
   * ترازنامه درختی (با ساختار hierarchy حساب‌ها)
   */
  async getBalanceSheetTree(
    companyId: string,
    endDate: string,
  ): Promise<any> {
    if (!companyId || !endDate) {
      throw new BadRequestException('پارامترهای company_id, end_date الزامی هستند');
    }

    const result = await this.dataSource.query(
      `SELECT get_balance_sheet_tree($1, $2) AS result`,
      [companyId, endDate],
    );
    const data = result[0]?.result;
    if (!data) {
      throw new BadRequestException('خطا در تهیه ترازنامه درختی');
    }
    return data;
  }

async getGeneralJournal(
  companyId: string,
  startDate: string,
  endDate: string,
  page: number = 1,
  pageSize: number = 50,
  accountId?: string,
  tafzilId?: string,
): Promise<any> {
  const result = await this.dataSource.query(
    `SELECT get_general_journal($1, $2, $3, $4, $5, $6, $7) AS result`,
    [companyId, startDate, endDate, page, pageSize, accountId || null, tafzilId || null],
  );
  const data = result[0]?.result;
  if (!data || data.success === false) {
    throw new BadRequestException(data?.message || 'خطا در تهیه دفتر روزنامه');
  }
  return data;
}
  async getAccountBrowser(
    companyId: string,
    endDate: string,
    accountId?: string,
    tafzilId?: string,
    page: number = 1,
    pageSize: number = 50,
  ): Promise<any> {
    if (!companyId || !endDate) {
      throw new BadRequestException('شناسه شرکت و تاریخ پایان الزامی است');
    }

    const result = await this.dataSource.query(
      `SELECT get_account_browser($1, $2, $3, $4, $5, $6) AS result`,
      [companyId, endDate, accountId || null, tafzilId || null, page, pageSize],
    );
    const data = result[0]?.result;
    if (!data || data.success === false) {
      throw new BadRequestException(data?.message || 'خطا در مرور حساب‌ها');
    }
    return data;
  }


    async getAccountHierarchy(
    companyId: string,
    endDate: string,
startDate:string,
  ): Promise<any> {
    if (!companyId || !endDate) {
      throw new BadRequestException('شناسه شرکت و تاریخ پایان الزامی است');
    }

     const result = await this.dataSource.query(
        `SELECT get_account_hierarchy($1, $2, $3) AS result`,
        [companyId, startDate, endDate],
      );
      return result[0]?.result ?? { roots: [] };
  }

  async getAccountTransactions(
    companyId: string,
    accountId: string,
    startDate: string,
    endDate: string,
    tafzilId?: string,
  ): Promise<any> {
    if (!companyId || !accountId || !startDate || !endDate) {
      throw new BadRequestException('شناسه شرکت، حساب و بازهٔ زمانی الزامی است');
    }

    const result = await this.dataSource.query(
      `SELECT get_account_transactions($1, $2, $3, $4, $5) AS result`,
      [companyId, accountId, startDate, endDate,tafzilId || null],
    );
    const data = result[0]?.result;
    if (!data || data.success === false) {
      throw new BadRequestException(data?.message || 'خطا در دریافت تراکنش‌های حساب');
    }
    return data;
  }


  async getGeneralLedger(
    companyId: string,
    accountId: string,
    startDate: string,
    endDate: string,
    page: number = 1,
    pageSize: number = 50,
  ): Promise<any> {
    if (!companyId || !accountId || !startDate || !endDate) {
      throw new BadRequestException('شناسه شرکت، حساب و بازهٔ زمانی الزامی است');
    }

    const result = await this.dataSource.query(
      `SELECT get_general_ledger($1, $2, $3, $4, $5, $6) AS result`,
      [companyId, accountId, startDate, endDate, page, pageSize],
    );

    const data = result[0]?.result;
    if (!data || data.success === false) {
      throw new BadRequestException(data?.message || 'خطا در تهیه دفتر کل');
    }
    return data;
  }


  async findAll(
    companyId: string,
    filtersDto: JournalFiltersDto,
    fiscalPeriodId:string,
  ): Promise<{
    items: JournalEntry[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // ایجاد QueryBuilder
    const queryBuilder = this.journalEntryRepository.createQueryBuilder('je');
    //.leftJoinAndSelect('je.items', 'items')
    const sortBy = filtersDto.sortBy || 'created_at';
    const sortOrder = filtersDto.sortOrder || 'DESC';

    // اعمال فیلترهای داینامیک
    this.journalFilterService.applyFilters(queryBuilder, filtersDto, companyId,fiscalPeriodId);
    // صفحه‌بندی
    const page = filtersDto.page || 1;
    const limit = filtersDto.limit || 20;
    queryBuilder.orderBy(sortBy, sortOrder);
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

  /**
   * دریافت لیست ساده (بدون صفحه‌بندی برای اکسل)
   */
  async findAllForExport(
    companyId: string,
    filtersDto: JournalFiltersDto,
     fiscalPeriodId:string,
  ): Promise<JournalEntry[]> {
    const queryBuilder = this.journalEntryRepository
      .createQueryBuilder('je')
      .leftJoinAndSelect('je.items', 'items');

    this.journalFilterService.applyFilters(queryBuilder, filtersDto, companyId,fiscalPeriodId);

    return queryBuilder.getMany();
  }
  async findOne(id: string, companyId: string): Promise<JournalEntry> {
    const entry = await this.journalEntryRepository
      .createQueryBuilder('je')
      .where('je.id = :id', { id })
      .andWhere('je.company_id = :companyId', { companyId })
      .andWhere('je.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('je.items', 'items')
      .getOne();

    if (!entry) {
      throw new NotFoundException('Journal entry not found');
    }

    return entry;
  }

  async post(
    id: string,
    companyId: string,
    userId: string,
  ): Promise<JournalEntry> {
    const entry = await this.findOne(id, companyId);

    if (entry.status !== 'draft') {
      throw new BadRequestException('Only draft entries can be posted');
    }

    // Check balance using database function
    const isBalanced = await this.dbFunctions.checkJournalBalance(id);
    if (!isBalanced) {
      throw new BadRequestException('Journal entry is not balanced');
    }

    await this.journalEntryRepository.update(id, {
      status: 'posted',
      posted_by: userId,
      posted_at: new Date(),
      updated_by: userId,
    });

    return this.findOne(id, companyId);
  }

  async reverse(id: string, companyId: string, userId: string): Promise<any> {
    await this.findOne(id, companyId);
    const newEntryId = await this.dbFunctions.reverseJournalEntry(id, userId);
    return this.findOne(newEntryId, companyId);
  }

  private async generateEntryNumber(companyId: string): Promise<string> {
    const lastEntry = await this.journalEntryRepository
      .createQueryBuilder('je')
      .where('je.company_id = :companyId', { companyId })
      .orderBy('je.created_at', 'DESC')
      .getOne();

    const lastNumber = lastEntry
      ? parseInt(lastEntry.entry_number.split('-')[1])
      : 0;
    const year = new Date().getFullYear();
    return `JE-${year}-${String(lastNumber + 1).padStart(6, '0')}`;
  }
}
