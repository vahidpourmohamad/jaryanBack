import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { FiscalPeriod } from '../entities/fiscal-period.entity';
import { CreateFiscalPeriodDto } from '../dto/create-fiscal-period.dto';
import { UpdateFiscalPeriodDto } from '../dto/update-fiscal-period.dto';
import {  CloseFiscalYearDto } from '../dto/close-fiscal-period.dto';

@Injectable()
export class FiscalPeriodsService {
  constructor(
    @InjectRepository(FiscalPeriod)
    private fiscalPeriodRepository: Repository<FiscalPeriod>,
      private dataSource: DataSource,
  ) {}

  async create(createDto: CreateFiscalPeriodDto, companyId: string, userId: string): Promise<FiscalPeriod> {
    // Check for overlapping periods
    const overlapping = await this.fiscalPeriodRepository
      .createQueryBuilder('fp')
      .where('fp.company_id = :companyId', { companyId })
      .andWhere('fp.is_enabled = :enabled', { enabled: true })
      .andWhere(
        '(fp.start_date <= :endDate AND fp.end_date >= :startDate)',
        { startDate: createDto.start_date, endDate: createDto.end_date },
      )
      .getOne();

    if (overlapping) {
      throw new BadRequestException('Fiscal period overlaps with existing period');
    }

    const period = this.fiscalPeriodRepository.create({
      ...createDto,
      company_id: companyId,
      created_by: userId,
      is_enabled: true,
    });

    return this.fiscalPeriodRepository.save(period);
  }

  async findAll(companyId: string): Promise<FiscalPeriod[]> {
    return this.fiscalPeriodRepository
      .createQueryBuilder('fp')
      .where('fp.company_id = :companyId', { companyId })
      .andWhere('fp.is_enabled = :enabled', { enabled: true })
      .orderBy('fp.start_date', 'DESC')
      .getMany();
  }

  async findOne(id: string, companyId: string): Promise<FiscalPeriod> {
    const period = await this.fiscalPeriodRepository
      .createQueryBuilder('fp')
      .where('fp.id = :id', { id })
      .andWhere('fp.company_id = :companyId', { companyId })
      .andWhere('fp.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!period) {
      throw new NotFoundException('Fiscal period not found');
    }

    return period;
  }

  async getCurrentPeriod(companyId: string): Promise<FiscalPeriod | null> {
    const today = new Date();
    return this.fiscalPeriodRepository
      .createQueryBuilder('fp')
      .where('fp.company_id = :companyId', { companyId })
      .andWhere('fp.is_enabled = :enabled', { enabled: true })
      .andWhere('fp.start_date <= :today', { today })
      .andWhere('fp.end_date >= :today', { today })
      .getOne();
  }

  async update(id: string, updateDto: UpdateFiscalPeriodDto, companyId: string, userId: string): Promise<FiscalPeriod> {
    await this.findOne(id, companyId);
    await this.fiscalPeriodRepository.update(id, {
      ...updateDto,
      updated_by: userId,
      updated_at: new Date(),
    });
    return this.findOne(id, companyId);
  }

  async getReconciliationReport(
    companyId: string,
    fiscalPeriodId: string,
  ): Promise<any> {
    const result = await this.dataSource.query(
      `SELECT get_reconciliation_report($1, $2) AS report`,
      [companyId, fiscalPeriodId],
    );

    const report = result[0]?.report;

    if (!report) {
      throw new BadRequestException('خطا در دریافت گزارش تطابق');
    }

    return report;
  }

  /**
   * بستن سال مالی و ایجاد دوره جدید
   */
  async closeFiscalYear(dto: CloseFiscalYearDto,companyId:string,fiscalPeriodId:string,userId:string): Promise<any> {
    // اعتبارسنجی اولیه
    if (!companyId || !fiscalPeriodId || !userId) {
      throw new BadRequestException('شناسه شرکت، دوره مالی و کاربر الزامی است');
    }

    const closeDate = dto.closeDate ? new Date(dto.closeDate) : new Date();

    const result = await this.dataSource.query(
      `SELECT close_fiscal_year($1, $2, $3, $4, $5, $6) AS result`,
      [
      companyId,
        fiscalPeriodId,
        userId,
        closeDate.toISOString().split('T')[0],
        dto.newStartDate || null,
        dto.newEndDate || null,
      ],
    );

    const closeResult = result[0]?.result;

    if (!closeResult) {
      throw new BadRequestException('خطا در بستن سال مالی');
    }

    if (!closeResult.success) {
      throw new BadRequestException(closeResult.message || 'خطا در بستن سال مالی');
    }

    return closeResult;
  }


 /**
   * بستن سال مالی و ایجاد دوره جدید
   */
  async createDefualtAccountsChart(companyId:string,userId:string): Promise<any> {
    // اعتبارسنجی اولیه
    if (!companyId  || !userId) {
      throw new BadRequestException('شناسه شرکت، دوره مالی و کاربر الزامی است');
    }




    const result = await this.dataSource.query(
      `SELECT  public.create_default_chart_of_accounts(
$1, $2) AS result`,
      [
        companyId,
        userId,
      ],
    );

    const CDAC = result[0]?.result;

    // if (!CDAC) {
    //   throw new BadRequestException('خطا');
    // }

    if (!CDAC.success) {
      throw new BadRequestException(CDAC.message || 'خطا در   ');
    }

    return CDAC;
  }


  /**
   * دریافت دوره مالی جاری
   */
  async getCurrentFiscalPeriod(companyId: string): Promise<FiscalPeriod | null> {
    const now = new Date().toISOString().split('T')[0];
    return this.fiscalPeriodRepository
      .createQueryBuilder('fp')
      .where('fp.company_id = :companyId', { companyId })
      .andWhere('fp.start_date <= :now', { now })
      .andWhere('fp.end_date >= :now', { now })
      .andWhere('fp.is_enabled = true')
      .getOne();
  }

  /**
   * دریافت لیست دوره‌های مالی
   */
  async getFiscalPeriods(companyId: string): Promise<FiscalPeriod[]> {
    return this.fiscalPeriodRepository.find({
      where: { company_id: companyId, is_enabled: true },
      order: { start_date: 'DESC' },
    });
  }

  /**
   * دریافت یک دوره مالی با شناسه
   */
  async getFiscalPeriodById(
    companyId: string,
    fiscalPeriodId: string,
  ): Promise<FiscalPeriod | null> {
    return this.fiscalPeriodRepository.findOne({
      where: { id: fiscalPeriodId, company_id: companyId, is_enabled: true },
    });
  }

  async remove(id: string, companyId: string, userId: string): Promise<void> {
    await this.findOne(id, companyId);
    await this.fiscalPeriodRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }
}