import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { PaymentItem } from '../entities/payment-item.entity';
import { PaymentLink } from '../entities/payment-link.entity';
import { CreatePaymentDto, PaymentStatus } from '../dto/create-payment.dto';
import { UpdatePaymentDto } from '../dto/update-payment.dto';
import { PaymentFiltersDto } from '../dto/payment-filters.dto';
import { PaymentFilterService } from './payment-filter.service';
import { concat } from 'rxjs';
import { PayVatDto } from '../dto/pay-vat.dto';
import { DeleteVatPaymentDto } from '../dto/delete-vat-payment.dto';
import { UpdateVatPaymentDto } from '../dto/update-vat-payment.dto';
import { ListVatPaymentsQueryDto } from '../dto/list-vat-payments-query.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(PaymentItem)
    private paymentItemRepository: Repository<PaymentItem>,
    @InjectRepository(PaymentLink)
    private paymentLinkRepository: Repository<PaymentLink>,
     private paymentFilterService : PaymentFilterService,
    private dataSource: DataSource,
  ) {}

  // ==================== ایجاد پرداخت جدید ====================
  async create(createDto: CreatePaymentDto, companyId: string, userId: string): Promise<any> {
    // آماده سازی داده برای تابع دیتابیس
    const paymentData = {
      company_id: companyId,
      party_id: createDto.party_id,
      type: createDto.type,
      amount: createDto.amount,
      date: createDto.date,
      reference_number: createDto.reference_number,
      description: createDto.description,
      notes: createDto.notes,
      created_by: userId,
      items: createDto.items.map(item => ({
        type: item.type,
        amount: item.amount,
        date: item.date || createDto.date,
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
   console.log(paymentData);
    // فراخوانی تابع دیتابیس
    const result = await this.dataSource.query(
      `SELECT process_payment($1) as result`,
      [paymentData],
    );

    const response = result[0]?.result;
    
    if (!response?.success) {
      throw new BadRequestException(response?.message || 'خطا در ثبت پرداخت');
    }

    
    // بازگرداندن نتیجه کامل شامل payment_id و journal_entry_id
    return {
      paymentId: response.payment_id,
      journalEntryId: response.journal_entry_id,
      items: response.items,
      message: response.message,
    };
  }
async updatePayment(
    id: string,
    updateDto: UpdatePaymentDto,
    companyId: string,
    userId: string,
): Promise<any> {
    // بررسی وجود پرداخت
    const existingPayment = await this.findOne(id, companyId);

    // آماده‌سازی داده جدید
    const newPaymentData = {
        company_id: companyId,
        party_id: updateDto.party_id || existingPayment.party_id,
        type: existingPayment.type,
        amount: updateDto.amount || existingPayment.amount,
        date: updateDto.date || existingPayment.date,
        reference_number: updateDto.reference_number,
        description: updateDto.description,
        notes: updateDto.notes,
        created_by: userId,
        items: updateDto.items?.map(item => ({
            type: item.type,
            amount: item.amount,
            date: item.date || updateDto.date || existingPayment.date,
            description: item.description,
            bank_account_id: item.bank_account_id,
            transaction_id: item.transaction_id,
            transaction_fee: item.transaction_fee,
            new_cheque_number: item.new_cheque_number,
            new_cheque_sayyad_number: item.new_cheque_sayyad_number,
            new_cheque_bank_name: item.new_cheque_bank_name,
            new_cheque_bank_account_id: item.new_cheque_bank_account_id,
            new_cheque_due_date: item.new_cheque_due_date,
            new_cheque_payer_name: item.new_cheque_payer_name,
            new_cheque_payer_national_id: item.new_cheque_payer_national_id,
            new_cheque_receiver_name: item.new_cheque_receiver_name,
            new_cheque_receiver_national_id: item.new_cheque_receiver_national_id,
            existing_cheque_id: item.existing_cheque_id,
            third_party_id: item.third_party_id,
            third_party_name: item.third_party_name,
        })) || [],
    };

    // فراخوانی تابع دیتابیس
    const result = await this.dataSource.query(
        `SELECT update_payment_v2($1, $2, $3) as result`,
        [id, newPaymentData, userId],
    );

    const response = result[0]?.result;
    
    if (!response?.success) {
        throw new BadRequestException(response?.message || 'خطا در ویرایش پرداخت');
    }

    return {
        oldPaymentId: response.old_payment_id,
        newPaymentId: response.new_payment_id,
        oldJournalEntryId: response.old_journal_entry_id,
        newJournalEntryId: response.new_journal_entry_id,
        entryNumber: response.entry_number,
        paymentNumber: response.payment_number,
        items: response.items,
        message: response.message,
    };
}

  // ==================== لغو پرداخت ====================
  async cancel(id: string, companyId: string, userId: string, reason?: string): Promise<any> {
    const payment = await this.findOne(id, companyId);

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new BadRequestException('Only completed payments can be cancelled');
    }

    const result = await this.dataSource.query(
      `SELECT cancel_payment($1, $2, $3) as result`,
      [id, userId, reason],
    );

    const response = result[0]?.result;
    
    if (!response?.success) {
      throw new BadRequestException(response?.message || 'خطا در لغو پرداخت');
    }

    return {
      paymentId: response.payment_id,
      reverseJournalEntryId: response.reverse_journal_entry_id,
      message: response.message,
    };
  }

  // ==================== تکمیل پرداخت ====================
  async complete(id: string, companyId: string, userId: string): Promise<Payment> {
    const payment = await this.findOne(id, companyId);

    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException('Only pending payments can be completed');
    }

    await this.paymentRepository.update(id, {
      status: PaymentStatus.COMPLETED,
      updated_by: userId,
      updated_at: new Date(),
    });

    return this.findOne(id, companyId);
  }




async findAll(
    companyId: string,
    filtersDto: PaymentFiltersDto,
    fiscalId:string
  ): Promise<{
    items: Payment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // ایجاد QueryBuilder
    const queryBuilder = this.paymentRepository
      .createQueryBuilder('payment')
       .leftJoinAndSelect('payment.party', 'party');

    // اعمال فیلترهای داینامیک
    this.paymentFilterService.applyFilters(queryBuilder, filtersDto, companyId,fiscalId);


    const sortBy = 'payment.'+filtersDto.sortBy || 'payment.payment_no';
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


  // ==================== دریافت یک پرداخت ====================
  async findOne(id: string, companyId: string): Promise<Payment> {
    const payment = await this.paymentRepository
      .createQueryBuilder('p')
      .where('p.id = :id', { id })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }
  async findOneByjournalEntryId(journal_entry_Id: string, companyId: string): Promise<Payment> {
    const payment = await this.paymentRepository
      .createQueryBuilder('p')
      .where('p.journal_entry_Id = :journal_entry_Id', { journal_entry_Id })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }
 async findPaymentItemsByPaymentId(payment_id: string, companyId: string): Promise<PaymentItem[]> {
    const paymentItems = await this.paymentItemRepository
      .createQueryBuilder('p')
      .where('p.payment_id = :payment_id', { payment_id: payment_id })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getMany();

    if (!paymentItems) {
      throw new NotFoundException('Payment not found');
    }

    return paymentItems;
  }
  // ============================================================
    // 1. پرداخت VAT
    // ============================================================
    async payVat(companyId: string, userId: string, dto: PayVatDto) {
    
        const rawResult = await this.dataSource.query(
            `SELECT public.pay_vat(
                $1::uuid, $2::uuid, $3::uuid, $4::bigint,
                $5::date, $6::text, $7::text, $8::uuid
            ) AS result`,
            [
                companyId,
                userId,
                dto.bank_account_id,
                dto.amount,
                dto.payment_date ?? null,
                dto.reference_number ?? null,
                dto.description ?? null,
                dto.fiscal_period_id ?? null,
            ],
        );

        const result = rawResult[0]?.result;
        this.checkResult(result, 'پرداخت مالیات');
        return result;
    }

    // ============================================================
    // 2. ویرایش پرداخت VAT
    // ============================================================
    async updateVatPayment(
        companyId: string,
        userId: string,
        vatPaymentId: string,
        dto: UpdateVatPaymentDto,
    ) {
   
        // اعتبارسنجی اولیه سند
        await this.ensureExists(vatPaymentId, companyId);

        // ساخت jsonb
        const newData: Record<string, any> = {};
        if (dto.amount !== undefined) newData.amount = dto.amount;
        if (dto.bank_account_id !== undefined) {
            newData.bank_account_id = dto.bank_account_id;
        }
        if (dto.payment_date !== undefined) {
            newData.payment_date = dto.payment_date;
        }
        if (dto.reference_number !== undefined) {
            newData.reference_number = dto.reference_number;
        }
        if (dto.description !== undefined) {
            newData.description = dto.description;
        }
        if (dto.fiscal_period_id !== undefined) {
            newData.fiscal_period_id = dto.fiscal_period_id;
        }

        if (Object.keys(newData).length === 0) {
            throw new BadRequestException('هیچ فیلدی برای ویرایش ارسال نشده است');
        }

        const rawResult = await this.dataSource.query(
            `SELECT public.update_vat_payment(
                $1::uuid, $2::jsonb, $3::uuid
            ) AS result`,
            [vatPaymentId, JSON.stringify(newData), userId],
        );

        const result = rawResult[0]?.result;
        this.checkResult(result, 'ویرایش مالیات');
        return result;
    }

    // ============================================================
    // 3. حذف پرداخت VAT
    // ============================================================
    async deleteVatPayment(
        companyId: string,
        userId: string,
        vatPaymentId: string,
        dto: DeleteVatPaymentDto,
    ) {
       

        // اعتبارسنجی
        await this.ensureExists(vatPaymentId, companyId);

        const rawResult = await this.dataSource.query(
            `SELECT public.delete_vat_payment(
                $1::uuid, $2::uuid, $3::text
            ) AS result`,
            [vatPaymentId, userId, dto.reason ?? null],
        );

        const result = rawResult[0]?.result;
        this.checkResult(result, 'حذف مالیات');
        return result;
    }

    // ============================================================
    // 4. دریافت جزئیات یک پرداخت
    // ============================================================
    async getVatPaymentDetail(vatPaymentId: string, companyId: string) {
        const rawResult = await this.dataSource.query(
            `SELECT public.get_vat_payment_detail($1::uuid) AS result`,
            [vatPaymentId],
        );

        const result = rawResult[0]?.result;

        if (!result || result.success === false) {
            throw new NotFoundException(
                result?.message || 'فیش مالیاتی یافت نشد',
            );
        }

        // بررسی شرکت
        const paymentCompany = await this.dataSource.query(
            `SELECT company_id FROM public.journal_entries WHERE id = $1 LIMIT 1`,
            [vatPaymentId],
        );
        if (paymentCompany[0]?.company_id !== companyId) {
            throw new NotFoundException('فیش مالیاتی یافت نشد');
        }

        return result;
    }

    // ============================================================
    // 5. لیست پرداخت‌های VAT
    // ============================================================
    async listVatPayments(
        companyId: string,
        query: ListVatPaymentsQueryDto,
    ) {
        const page = query.page ?? 1;
        const pageSize = query.page_size ?? 20;

        const rawResult = await this.dataSource.query(
            `SELECT public.list_vat_payments(
                $1::uuid, $2::date, $3::date, $4::int, $5::int
            ) AS result`,
            [
                companyId,
                query.start_date ?? null,
                query.end_date ?? null,
                page,
                pageSize,
            ],
        );

        const result = rawResult[0]?.result;
        this.checkResult(result, 'دریافت لیست پرداخت‌ها');
        return result;
    }

    // ============================================================
    // 6. دریافت مانده فعلی VAT
    // ============================================================
 async getVatBalance(companyId: string) {
    // اعتبارسنجی
    if (!companyId) {
        throw new BadRequestException('شناسه شرکت الزامی است');
    }

    // واکشی هر چهار حساب
    const vatOutputAccountId = await this.resolveAccount(
        companyId,
        'vat_output',
        '210406',
    );

    const vatInputAccountId = await this.resolveAccount(
        companyId,
        'vat_input',
        '110404',
    );

    const vatPayableAccountId = await this.resolveAccount(
        companyId,
        'vat_payable',
        '210412',
    );

    const vatCreditAccountId = await this.resolveAccount(
        companyId,
        'vat_credit',
        '110406',
    );

    if (!vatOutputAccountId || !vatInputAccountId) {
        throw new NotFoundException(
            'حساب‌های VAT خرید/فروش (210406 / 110404) تنظیم نشده‌اند',
        );
    }

    // ✅ فقط حساب‌های موجود را در IN بگذار
    const accountIds = [
        vatOutputAccountId,
        vatInputAccountId,
        vatPayableAccountId,
        vatCreditAccountId,
    ].filter((id): id is string => id !== null && id !== undefined);

    if (accountIds.length === 0) {
        throw new NotFoundException('حساب VAT برای بررسی یافت نشد');
    }

    const result = await this.dataSource.query(
        `SELECT 
            COALESCE(SUM(CASE 
                WHEN ji.account_id = $2 THEN ji.credit - ji.debit 
                ELSE 0 
            END), 0)::bigint AS vat_output_balance,
            
            COALESCE(SUM(CASE 
                WHEN ji.account_id = $3 THEN ji.debit - ji.credit 
                ELSE 0 
            END), 0)::bigint AS vat_input_balance,
            
            COALESCE(SUM(CASE 
                WHEN ji.account_id = $4 THEN ji.credit - ji.debit 
                ELSE 0 
            END), 0)::bigint AS vat_payable_balance,
            
            COALESCE(SUM(CASE 
                WHEN ji.account_id = $5 THEN ji.debit - ji.credit 
                ELSE 0 
            END), 0)::bigint AS vat_credit_balance
            
         FROM public.journal_items ji
         JOIN public.journal_entries je ON je.id = ji.journal_entry_id
         WHERE ji.company_id = $1
           AND ji.account_id = ANY($6::uuid[])
           AND ji.is_enabled = true
           AND je.status = 'posted' 
           AND je.is_enabled = true`,
        [
            companyId,
            vatOutputAccountId,
            vatInputAccountId,
            vatPayableAccountId,
            vatCreditAccountId,
            accountIds,
        ],
    );

    const vatOutput = this.toInt(result[0]?.vat_output_balance);
    const vatInput = this.toInt(result[0]?.vat_input_balance);
    const vatPayable = this.toInt(result[0]?.vat_payable_balance);
    const vatCredit = this.toInt(result[0]?.vat_credit_balance);

    // مجموع بدهی و اعتبار
    const totalPayable = vatOutput + vatPayable;
    const totalCredit = vatInput + vatCredit;
    const net = totalPayable - totalCredit;

    // وضعیت
    const settlementType =
        net > 0 ? 'payable' : net < 0 ? 'credit' : 'balanced';

    // ✅ مبلغ پرداختنی واقعی (خالص)
    const amountToPay = Math.max(net, 0);
    // ✅ اعتبار قابل استفاده (خالص)
    const creditAvailable = Math.max(-net, 0);

    return {
        success: true,
        company_id: companyId,

        // تفکیک کامل
        breakdown: {
            current_output: vatOutput,
            current_input: vatInput,
            settled_payable: vatPayable,
            settled_credit: vatCredit,
        },

        // اعداد کلیدی
        total_payable: totalPayable,
        total_credit: totalCredit,
        net,

        // ✅ برای نمایش در داشبورد
        amount_to_pay: amountToPay,
        credit_available: creditAvailable,

        // نام‌گذاری استاندارد
        settlement_type: settlementType,

        // سازگاری با نسخه قبلی
        payable: totalPayable,
        credit: totalCredit,
        status: net > 0 ? 'debtor' : net < 0 ? 'creditor' : 'settled',
    };
}

    // ============================================================
    // کمکی‌ها
    // ============================================================
    private async ensureExists(vatPaymentId: string, companyId: string) {
        const rows = await this.dataSource.query(
            `SELECT id, company_id FROM public.journal_entries
             WHERE id = $1 AND source_type = 'vat_payment'
               AND status = 'posted' AND is_enabled = true
             LIMIT 1`,
            [vatPaymentId],
        );

        if (!rows[0]) {
            throw new NotFoundException(
                'فیش مالیاتی یافت نشد یا قابل ویرایش نیست',
            );
        }

        if (rows[0].company_id !== companyId) {
            throw new NotFoundException('فیش مالیاتی یافت نشد');
        }
    }

    private async resolveAccount(
        companyId: string,
        settingKey: string,
        fallbackCode: string,
    ): Promise<string | null> {
        const rows = await this.dataSource.query(
            `SELECT account_id FROM public.account_settings
             WHERE company_id = $1 AND key = $2 AND is_enabled = true
             LIMIT 1`,
            [companyId, settingKey],
        );

        if (rows[0]?.account_id) return rows[0].account_id;

        const fallback = await this.dataSource.query(
            `SELECT id FROM public.accounts
             WHERE company_id = $1 AND code = $2 AND is_enabled = true
             LIMIT 1`,
            [companyId, fallbackCode],
        );

        return fallback[0]?.id ?? null;
    }

    private checkResult(result: any, action: string) {
        if (!result) {
            throw new BadRequestException('پاسخ نامعتبر از دیتابیس');
        }
        if (result.success === false) {
            throw new BadRequestException(
                result.message || `خطا در ${action}`,
            );
        }
    }

    private toInt(value: any): number {
        if (value === null || value === undefined) return 0;
        if (typeof value === 'number') return value;
        if (typeof value === 'bigint') return Number(value);
        if (typeof value === 'string') return parseInt(value, 10) || 0;
        return 0;
    }
  // ==================== دریافت پرداخت‌های یک شخص ====================
  async findByParty(partyId: string, companyId: string): Promise<Payment[]> {
    return this.paymentRepository
      .createQueryBuilder('p')
      .where('p.party_id = :partyId', { partyId })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .orderBy('p.date', 'DESC')
      .getMany();
  }


async deletePaymentPhysical(id: string, companyId: string, userId: string): Promise<any> {
    // بررسی وجود پرداخت
    const payment = await this.findOne(id, companyId);

    // فراخوانی تابع دیتابیس
    const result = await this.dataSource.query(
        `SELECT delete_payment_physical($1, $2) as result`,
        [id, userId],
    );

    const response = result[0]?.result;
    
    if (!response?.success) {
        // اگر خطا مربوط به چک پاس شده باشد
        if (response?.error === 'CHEQUE_CLEARED') {
            throw new BadRequestException(
                'امکان حذف این پرداخت وجود ندارد. چون چکی در آن پاس شده است. لطفاً از عملیات برگشت (Cancel) استفاده کنید.'
            );
        }
        throw new BadRequestException(response?.message || 'خطا در حذف پرداخت');
    }

    return {
        deletedPaymentId: response.deleted_payment_id,
        deletedJournalEntryId: response.deleted_journal_entry_id,
        message: response.message,
    };
}
  // ==================== دریافت تاریخچه ویرایش‌های یک پرداخت ====================
  async getPaymentHistory(id: string, companyId: string): Promise<any[]> {
    await this.findOne(id, companyId);

    const links = await this.paymentLinkRepository
      .createQueryBuilder('pl')
      .where('pl.original_payment_id = :id OR pl.new_payment_id = :id', { id })
      .leftJoinAndSelect('pl.originalPayment', 'originalPayment')
      .leftJoinAndSelect('pl.newPayment', 'newPayment')
      .leftJoinAndSelect('pl.updatedBy', 'updatedBy')
      .orderBy('pl.updated_at', 'ASC')
      .getMany();

    return links;
  }
}