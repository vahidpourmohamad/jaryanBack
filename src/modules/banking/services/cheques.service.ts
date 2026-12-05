import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Cheque } from '../entities/cheque.entity';
import { CreateChequeDto, ChequeStatus } from '../dto/create-cheque.dto';
import { UpdateChequeDto } from '../dto/update-cheque.dto';
import { ChequeFiltersDto } from '../dto/cheque-filters.dto';
import { ChequeFilterService } from './cheque-filter.service';
import { ChequeOperationDto, ChequeOperationType } from '../dto/cheque-operation.dto';

@Injectable()
export class ChequesService {
  constructor(
    @InjectRepository(Cheque)
    private chequeRepository: Repository<Cheque>,
    private chequeFilterService: ChequeFilterService,
    private dataSource: DataSource,
  ) {}

  // ==================== متدهای موجود (که کار می‌کنند) ====================
  
  async create(createDto: CreateChequeDto, companyId: string, userId: string): Promise<Cheque> {
    const cheque = this.chequeRepository.create({
      ...createDto,
      company_id: companyId,
      created_by: userId,
      is_enabled: true,
    });

    return this.chequeRepository.save(cheque);
  }

  async findAll(
    companyId: string,
    filtersDto: ChequeFiltersDto,
    fiscalId:string
  ): Promise<{
    items: Cheque[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const queryBuilder = this.chequeRepository
      .createQueryBuilder('cheque')
      .leftJoinAndSelect('cheque.payer', 'payer')
      .leftJoinAndSelect('cheque.receiver', 'receiver')
      .leftJoinAndSelect('cheque.bankAccount', 'bankAccount');

    this.chequeFilterService.applyFilters(queryBuilder, filtersDto, companyId,fiscalId);

    const sortBy = filtersDto.sortBy || 'created_at';
    const sortOrder = filtersDto.sortOrder || 'DESC';
    
    let orderByField = `cheque.${sortBy}`;
    if (sortBy === 'payerName') {
      orderByField = 'payer.name';
    } else if (sortBy === 'receiverName') {
      orderByField = 'receiver.name';
    } else if (sortBy === 'bankName') {
      orderByField = 'bankAccount.bank_name';
    }
    
    queryBuilder.orderBy(orderByField, sortOrder);

    const page = filtersDto.page || 1;
    const limit = filtersDto.limit || 20;
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, companyId: string): Promise<Cheque> {
    const cheque = await this.chequeRepository
      .createQueryBuilder('c')
      .where('c.id = :id', { id })
      .andWhere('c.company_id = :companyId', { companyId })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('c.payer', 'payer')
      .leftJoinAndSelect('c.receiver', 'receiver')
      .leftJoinAndSelect('c.bankAccount', 'bankAccount')
      .getOne();

    if (!cheque) {
      throw new NotFoundException('Cheque not found');
    }

    return cheque;
  }

  async findByPayer(payerId: string, companyId: string,    fiscalId:string): Promise<Cheque[]> {
    return this.chequeRepository
      .createQueryBuilder('c')
      .where('c.payer_id = :payerId', { payerId })
      .andWhere('c.company_id = :companyId', { companyId })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .andWhere('c.fiscal_period_id = :fiscalId', { fiscalId })
      .orderBy('c.due_date', 'DESC')
      .getMany();
  }

  async findByReceiver(receiverId: string, companyId: string,    fiscalId:string): Promise<Cheque[]> {
    return this.chequeRepository
      .createQueryBuilder('c')
      .where('c.receiver_id = :receiverId', { receiverId })
      .andWhere('c.company_id = :companyId', { companyId })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .andWhere('c.fiscal_period_id = :fiscalId', { fiscalId })
      .orderBy('c.due_date', 'DESC')
      .getMany();
  }

  async getDueCheques(companyId: string,fiscalId:string, asOfDate: Date = new Date() ): Promise<Cheque[]> {
    return this.chequeRepository
      .createQueryBuilder('c')
      .where('c.company_id = :companyId', { companyId })
      .andWhere('c.due_date <= :asOfDate', { asOfDate })
      .andWhere('c.status IN (:...statuses)', { statuses: ['issued', 'received', 'pending'] })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .andWhere('c.fiscal_period_id = :fiscalId', { fiscalId })
      .orderBy('c.due_date', 'ASC')
      .getMany();
  }
  async getChequesReadyToTransfer(companyId: string, fiscalId:string): Promise<Cheque[]> {
    return this.chequeRepository
      .createQueryBuilder('c')
      .where('c.company_id = :companyId', { companyId })
    
      .andWhere('c.status IN (:...statuses)', { statuses: [ 'received'] })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .andWhere('c.fiscal_period_id = :fiscalId', { fiscalId })
      .orderBy('c.due_date', 'ASC')
      .getMany();
  }

  async clearCheque(id: string, companyId: string, userId: string): Promise<Cheque> {
    const cheque = await this.findOne(id, companyId);

    if (cheque.status !== 'received') {
      throw new BadRequestException('Only received cheques can be cleared');
    }

    await this.chequeRepository.update(id, {
      status: 'cleared',
      updated_by: userId,
      updated_at: new Date(),
    });

    return this.findOne(id, companyId);
  }

  async bounceCheque(id: string, companyId: string, userId: string, reason?: string): Promise<Cheque> {
    const cheque = await this.findOne(id, companyId);

    if (cheque.status !== 'received') {
      throw new BadRequestException('Only received cheques can be bounced');
    }

    await this.chequeRepository.update(id, {
      status: 'bounced',
      notes: reason ? `${cheque.notes}\nBounced: ${reason}` : cheque.notes,
      updated_by: userId,
      updated_at: new Date(),
    });

    return this.findOne(id, companyId);
  }

  async cancelCheque(id: string, companyId: string, userId: string): Promise<Cheque> {
    const cheque = await this.findOne(id, companyId);

    if (cheque.status === 'cleared') {
      throw new BadRequestException('Cannot cancel a cleared cheque');
    }

    await this.chequeRepository.update(id, {
      status: 'cancelled',
      updated_by: userId,
      updated_at: new Date(),
    });

    return this.findOne(id, companyId);
  }

  async update(id: string, updateDto: UpdateChequeDto, companyId: string, userId: string): Promise<Cheque> {
    const cheque = await this.findOne(id, companyId);

    if (cheque.status !== 'pending' && cheque.status !== 'issued') {
      throw new BadRequestException('Only pending or issued cheques can be updated');
    }

    await this.chequeRepository.update(id, {
      ...updateDto,
      updated_by: userId,
      updated_at: new Date(),
    });

    return this.findOne(id, companyId);
  }

  async remove(id: string, companyId: string, userId: string): Promise<void> {
    const cheque = await this.findOne(id, companyId);

    if (cheque.status !== 'pending') {
      throw new BadRequestException('Only pending cheques can be deleted');
    }

    await this.chequeRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }

  async getChequeBook(companyId: string, startNumber: string, endNumber: string): Promise<any> {
    const start = parseInt(startNumber);
    const end = parseInt(endNumber);
    const cheques = [];

    for (let i = start; i <= end; i++) {
      const chequeNumber = i.toString().padStart(startNumber.length, '0');
      const existing = await this.chequeRepository.findOne({
        where: { company_id: companyId, cheque_number: chequeNumber, is_enabled: true },
      });

      cheques.push({
        number: chequeNumber,
        status: existing?.status || 'available',
        id: existing?.id,
      });
    }

    return cheques;
  }

  // ==================== متدهای جدید اضافه شده ====================

  /**
   * پردازش عملیات چک (پاس شدن/عودت/برگشت)
   * این متد تابع دیتابیسی process_cheque_operation را فراخوانی می‌کند
   */
 async processChequeOperation(
    operationDto: ChequeOperationDto,
    companyId: string,
    userId: string,
): Promise<any> {
    // بررسی وجود چک
    const cheque = await this.findOne(operationDto.cheque_id, companyId);

    // برای عملیات پاس شدن، بررسی وجود حساب بانکی
    if (operationDto.operation_type === ChequeOperationType.CLEAR && !operationDto.bank_account_id) {
        throw new BadRequestException('برای پاس کردن چک، شناسه حساب بانکی الزامی است');
    }

    // فراخوانی تابع دیتابیس با 6 پارامتر (اضافه شدن clear_date)
    const result = await this.dataSource.query(
        `SELECT process_cheque_operation($1, $2, $3, $4, $5, $6) as result`,
        [
            operationDto.cheque_id,
            operationDto.operation_type,
            operationDto.bank_account_id || null,
            operationDto.clear_date || null,        // تاریخ پاس شدن چک (اختیاری)
            operationDto.description || null,
            userId,
        ],
    );

    const response = result[0]?.result;

    if (!response?.success) {
        throw new BadRequestException(response?.message || 'خطا در پردازش چک');
    }

    return {
        chequeId: response.cheque_id,
        status: response.status,
        operation: response.operation,
        journalEntryId: response.journal_entry_id,
        entryNumber: response.entry_number,
        operationDate: response.operation_date,
        bankTafzilId: response.bank_tafzil_id,
        message: response.message,
    };
}
  /**
   * دریافت وضعیت چک
   */
  async getChequeStatus(id: string, companyId: string): Promise<any> {
    const cheque = await this.findOne(id, companyId);
    
    return {
      id: cheque.id,
      cheque_number: cheque.cheque_number,
      sayyad_number: cheque.sayyad_number,
      status: cheque.status,
      status_name: this.getStatusName(cheque.status),
      amount: cheque.amount,
      issue_date: cheque.issue_date,
      due_date: cheque.due_date,
      remaining_days: this.getRemainingDays(cheque.due_date),
      can_clear: cheque.status === 'received', // فقط چک‌های دریافتی قابل پاس شدن هستند
      can_return: cheque.status === 'issued' || cheque.status === 'received',
      can_cancel: cheque.status !== 'cleared' && cheque.status !== 'cancelled',
      payer_name: cheque.payer_name,
      receiver_name: cheque.receiver_name,
      bank_name: cheque.bank_name,
    };
  }

  /**
   * دریافت گزارش چک‌ها
   */
  async getChequeReport(
    companyId: string,
    startDate: Date,
    endDate: Date, fiscalId:string
  ): Promise<any> {
    const cheques = await this.chequeRepository
      .createQueryBuilder('c')
      .where('c.company_id = :companyId', { companyId })
      .andWhere('c.issue_date BETWEEN :startDate AND :endDate', { startDate, endDate })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .andWhere('c.fiscal_period_id = :fiscalId', { fiscalId })
      .leftJoinAndSelect('c.payer', 'payer')
      .leftJoinAndSelect('c.receiver', 'receiver')
      .getMany();

    const summary = {
      total_issued: 0,
      total_received: 0,
      total_cleared: 0,
      total_bounced: 0,
      total_cancelled: 0,
      total_transferred: 0,
      total_returned: 0,
      total_pending: 0,
      amount_issued: 0,
      amount_received: 0,
      amount_cleared: 0,
      amount_bounced: 0,
      amount_cancelled: 0,
      amount_transferred: 0,
      amount_returned: 0,
      amount_pending: 0,
    };

    for (const cheque of cheques) {
      const amount = Number(cheque.amount);
      switch (cheque.status) {
        case 'issued':
          summary.total_issued++;
          summary.amount_issued += amount;
          break;
        case 'received':
          summary.total_received++;
          summary.amount_received += amount;
          break;
        case 'cleared':
          summary.total_cleared++;
          summary.amount_cleared += amount;
          break;
        case 'bounced':
          summary.total_bounced++;
          summary.amount_bounced += amount;
          break;
        case 'cancelled':
          summary.total_cancelled++;
          summary.amount_cancelled += amount;
          break;
        case 'transferred':
          summary.total_transferred++;
          summary.amount_transferred += amount;
          break;
        case 'returned':
          summary.total_returned++;
          summary.amount_returned += amount;
          break;
        default:
          summary.total_pending++;
          summary.amount_pending += amount;
          break;
      }
    }

    return {
      period: { startDate, endDate },
      summary,
      details: cheques,
      total_count: cheques.length,
      total_amount: cheques.reduce((sum, c) => sum + Number(c.amount), 0),
    };
  }

  /**
   * دریافت آمار چک‌ها
   */
  async getChequeStatistics(companyId: string, fiscalId:string): Promise<any> {
    const stats = await this.chequeRepository
      .createQueryBuilder('c')
      .select('c.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(CAST(c.amount AS DECIMAL))', 'total_amount')
      .where('c.company_id = :companyId', { companyId })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .andWhere('c.fiscal_period_id = :fiscalId', { fiscalId })
      .groupBy('c.status')
      .getRawMany();

    const dueCheques = await this.getDueCheques(companyId,fiscalId);
    const dueAmount = dueCheques.reduce((sum, c) => sum + Number(c.amount), 0);

    return {
      by_status: stats,
      due_count: dueCheques.length,
      due_amount: dueAmount,
      total_count: stats.reduce((sum, s) => sum + parseInt(s.count), 0),
      total_amount: stats.reduce((sum, s) => sum + parseFloat(s.total_amount), 0),
    };
  }

  /**
   * دریافت چک‌های یک حساب بانکی
   */
  async findByBankAccount(bankAccountId: string, companyId: string, fiscalId:string): Promise<Cheque[]> {
    return this.chequeRepository
      .createQueryBuilder('c')
      .where('c.bank_account_id = :bankAccountId', { bankAccountId })
      .andWhere('c.company_id = :companyId', { companyId })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .andWhere('c.fiscal_period_id = :fiscalId', { fiscalId })
      .orderBy('c.due_date', 'DESC')
      .getMany();
  }

  /**
   * دریافت چک‌های در حال انتظار (بدون وضعیت مشخص)
   */
  async getPendingCheques(companyId: string, fiscalId:string): Promise<Cheque[]> {
    return this.chequeRepository
      .createQueryBuilder('c')
      .where('c.company_id = :companyId', { companyId })
      .andWhere('c.status = :status', { status: 'pending' })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .andWhere('c.fiscal_period_id = :fiscalId', { fiscalId })
      .orderBy('c.created_at', 'DESC')
      .getMany();
  }

  // ==================== متدهای کمکی ====================

  private getStatusName(status: string): string {
    const statusMap: Record<string, string> = {
      issued: 'صادر شده',
      received: 'دریافت شده',
      transferred: 'ظهرنویسی شده',
      cleared: 'پاس شده',
      bounced: 'برگشت خورده',
      cancelled: 'ابطال شده',
      pending: 'در انتظار',
      returned: 'عودت داده شده',
    };
    return statusMap[status] || status;
  }

  private getRemainingDays(dueDate: Date): number {
    if (!dueDate) return 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
}