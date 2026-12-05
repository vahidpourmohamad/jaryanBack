import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BankAccount } from '../entities/bank-account.entity';
import { BankTransaction } from '../entities/bank-transaction.entity';
import { CreateBankAccountDto } from '../dto/create-bank-account.dto';
import { UpdateBankAccountDto } from '../dto/update-bank-account.dto';
import { BankAccountFiltersDto } from '../dto/bank-account-filters.dto';

@Injectable()
export class BankAccountsService {
  constructor(
    @InjectRepository(BankAccount)
    private bankAccountRepository: Repository<BankAccount>,
    @InjectRepository(BankTransaction)
    private bankTransactionRepository: Repository<BankTransaction>,
    private dataSource: DataSource,
  ) {}

  /**
   * ایجاد حساب بانکی/صندوق/تنخواه با استفاده از تابع دیتابیس
   */
  async create(
    createDto: CreateBankAccountDto,
    companyId: string,
    userId: string,
    fisicalPeriodId: string
  ): Promise<BankAccount> {
    try {
      // فراخوانی تابع PostgreSQL برای ایجاد حساب (با سند افتتاحیه در صورت وجود مانده اولیه)
       const result = await this.dataSource.query(
      `SELECT public.create_bank_account_with_opening(
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17
      ) AS new_id`,
      [
        companyId,                                   // 1  p_company_id
        userId,                                      // 2  p_user_id
        createDto.type,                              // 3  p_type
        createDto.bank_name,                         // 4  p_bank_name
        createDto.contra_type ?? 'capital',          // 5  p_contra_type
        createDto.branch_name ?? null,               // 6  p_branch_name
        createDto.account_number ?? null,            // 7  p_account_number
        createDto.iban ?? null,                      // 8  p_iban
        createDto.card_number ?? null,               // 9  p_card_number
        createDto.account_holder_name ?? null,       // 10 p_account_holder_name
        createDto.national_id ?? null,               // 11 p_national_id
        createDto.phone ?? null,                     // 12 p_phone
        createDto.currency_code ?? 'IRR',            // 13 p_currency_code
        createDto.opening_balance ?? 0,              // 14 p_opening_balance
        createDto.is_default ?? false,               // 15 p_is_default
        createDto.notes ?? null,                     // 16 p_notes
       fisicalPeriodId,          // 17 p_fiscal_period_id (اختیاری)
      ],
    );


      const newId = result[0]?.new_id;
      if (!newId) {
        throw new BadRequestException('خطا در ایجاد حساب بانکی');
      }

      // بازگرداندن موجودیت کامل
      return this.findOne(newId, companyId);
    } catch (error) {
      // اگر خطا از دیتابیس باشد، پیام آن را برمی‌گردانیم
      if (error) {
        throw new BadRequestException(`خطای دیتابیس: ${error }`);
      }
      throw error;
    }
  }

  /**
   * دریافت لیست حساب‌ها با فیلتر
   */
  async findAll(companyId: string, filters: BankAccountFiltersDto): Promise<BankAccount[]> {
    const query = this.bankAccountRepository
      .createQueryBuilder('ba')
      .where('ba.company_id = :companyId', { companyId })
      .andWhere('ba.is_enabled = :enabled', { enabled: true });

    if (filters.search) {
      query.andWhere(
        '(ba.bank_name ILIKE :search OR ba.account_number ILIKE :search OR ba.iban ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters.bank_name) {
      query.andWhere('ba.bank_name = :bankName', { bankName: filters.bank_name });
    }

    if (filters.is_default !== undefined) {
      query.andWhere('ba.is_default = :isDefault', { isDefault: filters.is_default });
    }

   
    // if (filters.type) {
    //   query.andWhere('ba.type = :type', { type: filters.type });
    // }

    query
      .orderBy('ba.bank_name', 'ASC')
      .skip((filters.page - 1) * filters.limit)
      .take(filters.limit);

    return query.getMany();
  }

  /**
   * دریافت یک حساب با شناسه
   */
  async findOne(id: string, companyId: string): Promise<BankAccount> {
    const bankAccount = await this.bankAccountRepository
      .createQueryBuilder('ba')
      .where('ba.id = :id', { id })
      .andWhere('ba.company_id = :companyId', { companyId })
      .andWhere('ba.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!bankAccount) {
      throw new NotFoundException('حساب بانکی یافت نشد');
    }

    return bankAccount;
  }

  /**
   * دریافت حساب پیش‌فرض
   */
  async getDefaultAccount(companyId: string): Promise<BankAccount | null> {
    return this.bankAccountRepository.findOne({
      where: { company_id: companyId, is_default: true, is_enabled: true },
    });
  }

  /**
   * دریافت مانده حساب
   */
  async getBalance(id: string, companyId: string): Promise<number> {
    const account = await this.findOne(id, companyId);
    return account.current_balance;
  }

  /**
   * دریافت حساب بر اساس tafzilId
   */
  async getOneByTafzilId(tafzilId: string, companyId: string): Promise<BankAccount> {
    const bankAccount = await this.bankAccountRepository
      .createQueryBuilder('ba')
      .where('ba.tafzil_id = :tafzilId', { tafzilId })
      .andWhere('ba.company_id = :companyId', { companyId })
      .andWhere('ba.is_enabled = :enabled', { enabled: true })
      .getOne();
    return bankAccount;
  }

  /**
   * به‌روزرسانی مانده حساب (برای تراکنش‌های داخلی)
   */
  async updateBalance(id: string, amount: number, companyId: string, userId: string): Promise<BankAccount> {
    const account = await this.findOne(id, companyId);
    const newBalance = account.current_balance + amount;

    await this.bankAccountRepository.update(id, {
      current_balance: newBalance,
      updated_by: userId,
      updated_at: new Date(),
    });

    return this.findOne(id, companyId);
  }

  /**
   * ویرایش حساب بانکی/صندوق/تنخواه با استفاده از تابع دیتابیس
   */
  async update(
    id: string,
    updateDto: UpdateBankAccountDto,
    companyId: string,
    userId: string,
    fiscalPeriodId:string
  ): Promise<BankAccount> {
    // ابتدا وجود حساب را بررسی می‌کنیم
    await this.findOne(id, companyId);

    try {



      // فراخوانی تابع PostgreSQL برای ویرایش حساب
      await this.dataSource.query(
        `SELECT public.update_bank_account_with_opening(
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,$16,$17
        )`,
        [
          companyId,
          id,                                           // p_bank_account_id
          userId,                                       // p_user_id
          updateDto.bank_name ?? (await this.findOne(id, companyId)).bank_name, // استفاده از مقدار فعلی در صورت نبود
          updateDto.branch_name ?? null,
          updateDto.account_number ?? null,
          updateDto.iban ?? null,
          updateDto.card_number ?? null,
          updateDto.account_holder_name ?? null,
          updateDto.national_id ?? null,
          updateDto.phone ?? null,
          updateDto.currency_code ?? 'IRR',
          updateDto.opening_balance ?? null,            // اگر NULL باشد تغییری نمی‌کند
          updateDto.is_default ?? null,
          updateDto.notes ?? null,
          updateDto.contra_type ?? null,                // فقط در صورت تغییر مانده لازم است
fiscalPeriodId
        ],
      );

      // بازگرداندن موجودیت به‌روزشده
      return this.findOne(id, companyId);
    } catch (error) {
      if (error) {
        throw new BadRequestException(`خطای دیتابیس: ${error}`);
      }
      throw error;
    }
  }

  /**
   * حذف حساب بانکی/صندوق/تنخواه با استفاده از تابع دیتابیس
   */
  async remove(id: string, companyId: string, userId: string): Promise<void> {
    // بررسی وجود حساب
    await this.findOne(id, companyId);

    try {
      await this.dataSource.query(
        `SELECT public.delete_bank_account($1, $2)`,
        [id, userId],
      );
    } catch (error) {
      if (error) {
        throw new BadRequestException(`خطای دیتابیس: ${error}`);
      }
      throw error;
    }
  }
}