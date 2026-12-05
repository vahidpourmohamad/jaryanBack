import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Brackets } from 'typeorm';
import { Party } from '../entities/party.entity';
import { CreatePartyDto } from '../dto/create-party.dto';
import { UpdatePartyDto } from '../dto/update-party.dto';
import { PartyFiltersDto } from '../dto/party-filters.dto';
import { ColumnFilterDto, FilterType, QueryPartiesDto } from '../dto/query-parties.dto';
import { PartyFilterService } from './party-filter.service';

@Injectable()
export class PartiesService {
  constructor(
    @InjectRepository(Party)
    private partyRepository: Repository<Party>,
    private dataSource: DataSource,
    private partyFilterService:PartyFilterService,
  ) {}

   /**
   * ایجاد شخص با استفاده از تابع PostgreSQL
   */
  async create(createDto: CreatePartyDto, companyId: string, userId: string,fiscalPeriodId: string ): Promise<Party> {
    try {
      const result = await this.dataSource.query(
      `SELECT public.create_party_with_opening(
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
        $17, $18, $19, $20, $21
      ) AS new_id`,
      [
        companyId,                                     // 1  p_company_id
        userId,                                        // 2  p_user_id
        createDto.type,                                // 3  p_type
        createDto.first_name ?? null,                  // 4  p_first_name
        createDto.last_name ?? null,                   // 5  p_last_name
        createDto.company_name ?? null,                // 6  p_company_name
        createDto.national_id ?? null,                 // 7  p_national_id
        createDto.economic_code ?? null,               // 8  p_economic_code
        createDto.phone ?? null,                       // 9  p_phone
        createDto.mobile ?? null,                      // 10 p_mobile
        createDto.email ?? null,                       // 11 p_email
        createDto.website ?? null,                     // 12 p_website
        createDto.tax_id ?? null,                      // 13 p_tax_id
        createDto.vat_number ?? null,                  // 14 p_vat_number
        createDto.credit_limit ?? 0,                   // 15 p_credit_limit
        createDto.payment_terms ?? 30,                 // 16 p_payment_terms
        createDto.notes ?? null,                       // 17 p_notes
        createDto.balance_type ?? null,                // 18 p_balance_type
        createDto.opening_amount ?? null,              // 19 p_opening_amount
        createDto.contra_type ?? 'capital',            // 20 p_contra_type
        createDto.fiscal_period_id ?? null,            // 21 p_fiscal_period_id
      ],
    );

      const newId = result[0]?.new_id;
      if (!newId) {
        throw new BadRequestException('خطا در ایجاد شخص');
      }

      return this.findOne(newId, companyId);
    } catch (error) {
      if (error) {
        throw new BadRequestException(`خطای دیتابیس: ${error}`);
      }
      throw error;
    }
  }

///این برای ایجاد صورت حساب اشخاص است
   async getPartyStatement(
    companyId: string,
    partyId: string,
    startDate: string,
    endDate: string,
    page: number = 1,
    pageSize: number = 50,
  ): Promise<any> {
    if (!companyId || !partyId || !startDate || !endDate) {
      throw new BadRequestException('پارامترهای ورودی ناقص هستند');
    }

   const result = await this.dataSource.query(
        `SELECT public.get_party_ledger_v2($1,$2,$3,$4,$5,$6) AS result`,
        [companyId, partyId, startDate, endDate, page, pageSize],
    );

    const statement = result[0]?.result;
    if (!statement) {
      throw new BadRequestException('خطا در دریافت گزارش');
    }

    return statement;
  }
  /**
   * جستجوی پیشرفته در اشخاص
   * @param companyId - شناسه شرکت
   * @param searchTerm - عبارت جستجو (مثلاً "وحید" یا "0912")
   * @param type - نوع شخص (اختیاری: individual یا legal)
   * @param limit - تعداد نتایج (پیش‌فرض 20)
   * @returns لیست اشخاص منطبق با جستجو
   */
  async searchParties(
    companyId: string,
    searchTerm: string,
    type?: string,
    limit: number = 20,
  ): Promise<Party[]> {
    if (!searchTerm || searchTerm.trim().length === 0) {
      return [];
    }

    const searchPattern = `%${searchTerm.trim()}%`;

    const query = this.partyRepository
      .createQueryBuilder('p')
      .where('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .andWhere(
        new Brackets(qb => {
          qb.where('p.first_name ILIKE :search', { search: searchPattern })
            .orWhere('p.last_name ILIKE :search', { search: searchPattern })
            .orWhere('p.company_name ILIKE :search', { search: searchPattern })
            .orWhere('p.phone ILIKE :search', { search: searchPattern })
            .orWhere('p.mobile ILIKE :search', { search: searchPattern })
            .orWhere('p.email ILIKE :search', { search: searchPattern })
            .orWhere('p.national_id ILIKE :search', { search: searchPattern })
            .orWhere("CONCAT(p.first_name, ' ', p.last_name) ILIKE :search", { search: searchPattern })
            .orWhere("CONCAT(p.last_name, ' ', p.first_name) ILIKE :search", { search: searchPattern });
        }),
      )
      .leftJoinAndSelect('p.addresses', 'addresses')
      .leftJoinAndSelect('p.bankAccounts', 'bankAccounts');

    if (type) {
      query.andWhere('p.type = :type', { type });
    }

    query
      .orderBy('p.created_at', 'DESC')
      .take(limit);

    return query.getMany();
  }

  /**
   * جستجوی پیشرفته با صفحه‌بندی
   */
  async searchPartiesWithPagination(
    companyId: string,
    searchTerm: string,
    type?: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<[Party[], number]> {
    if (!searchTerm || searchTerm.trim().length === 0) {
      return [[], 0];
    }

    const searchPattern = `%${searchTerm.trim()}%`;

    const query = this.partyRepository
      .createQueryBuilder('p')
      .where('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .andWhere(
        new Brackets(qb => {
          qb.where('p.first_name ILIKE :search', { search: searchPattern })
            .orWhere('p.last_name ILIKE :search', { search: searchPattern })
            .orWhere('p.company_name ILIKE :search', { search: searchPattern })
            .orWhere('p.phone ILIKE :search', { search: searchPattern })
            .orWhere('p.mobile ILIKE :search', { search: searchPattern })
            .orWhere('p.email ILIKE :search', { search: searchPattern })
            .orWhere('p.national_id ILIKE :search', { search: searchPattern })
            .orWhere("CONCAT(p.first_name, ' ', p.last_name) ILIKE :search", { search: searchPattern })
            .orWhere("CONCAT(p.last_name, ' ', p.first_name) ILIKE :search", { search: searchPattern });
        }),
      )
      .leftJoinAndSelect('p.addresses', 'addresses')
      .leftJoinAndSelect('p.bankAccounts', 'bankAccounts');

    if (type) {
      query.andWhere('p.type = :type', { type });
    }

    query
      .orderBy('p.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    return query.getManyAndCount();
  }

  /**
   * جستجو بر اساس شماره تماس (دقیق)
   */
  async findByPhone(phone: string, companyId: string): Promise<Party | null> {
    return this.partyRepository
      .createQueryBuilder('p')
      .where('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .andWhere('(p.phone = :phone OR p.mobile = :phone)', { phone })
      .getOne();
  }

  /**
   * جستجو بر اساس کد ملی (دقیق)
   */
  async findByNationalId(nationalId: string, companyId: string): Promise<Party | null> {
    return this.partyRepository
      .createQueryBuilder('p')
      .where('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .andWhere('p.national_id = :nationalId', { nationalId })
      .getOne();
  }

  /**
   * جستجو بر اساس ایمیل (دقیق)
   */
  async findByEmail(email: string, companyId: string): Promise<Party | null> {
    return this.partyRepository
      .createQueryBuilder('p')
      .where('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .andWhere('p.email = :email', { email })
      .getOne();
  }
 async getOneByTafzilId(tafzilId: string, companyId: string): Promise<Party> {

      const party = await this.partyRepository
      .createQueryBuilder('ba')
      .where('ba.tafzil_id = :tafzilId', { tafzilId })
      .andWhere('ba.company_id = :companyId', { companyId })
      .andWhere('ba.is_enabled = :enabled', { enabled: true })
      .getOne();
    return party;
  }
  /**
   * جستجوی هوشمند (Auto-complete)
   */
  async autoComplete(
    companyId: string,
    searchTerm: string,
    limit: number = 10,
  ): Promise<Party[]> {
    // if (!searchTerm || searchTerm.trim().length === 0) {
    //   return [];
    // }
    try {
      
    
       console.log('َAuto complete');
    const searchPattern = `%${searchTerm.trim()}%`;
console.log('َ1');
    const query = this.partyRepository
      .createQueryBuilder('p')
      .where('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .andWhere(
        new Brackets(qb => {
          qb.where('p.first_name ILIKE :search', { search: searchPattern })
            .orWhere('p.last_name ILIKE :search', { search: searchPattern })
            .orWhere('p.company_name ILIKE :search', { search: searchPattern })
            .orWhere('p.phone ILIKE :search', { search: searchPattern })
            .orWhere('p.mobile ILIKE :search', { search: searchPattern })
            .orWhere("CONCAT(p.first_name, ' ', p.last_name) ILIKE :search", { search: searchPattern });
        }),
      );

       const sql = query.getSql();
  console.log('SQL Query:', sql);
  console.log('Parameters:', query.getParameters());
    const results = await query.limit(limit).getMany();

    return results;
    } catch (error) {
      console.log('َAuto complete Error ' +error);
    }
  }
    async searchPartiesQuery(queryDto: QueryPartiesDto,companyId: string,) {
    const { page, pageSize, sortField, isAscending, filters } = queryDto;
    
    // ساخت query builder
    const queryBuilder = this.partyRepository.createQueryBuilder('party');
     queryBuilder .where('party.company_id = :companyId', { companyId });
     queryBuilder .andWhere('party.is_enabled = :enabled', { enabled: true });
    // اعمال فیلترها
    if (filters) {
      for (const [field, filter] of Object.entries(filters)) {
        if (filter.value && filter.value.trim() !== '') {
          this.applyFilter(queryBuilder, field, filter);
        }
      }
    }
    
    // اعمال مرتب‌سازی
    if (sortField && this.isValidColumn(sortField)) {
      queryBuilder.orderBy(`party.${sortField}`, isAscending ? 'ASC' : 'DESC');
    } else {
      queryBuilder.orderBy('party.created_at', 'DESC');
    }
    
    // محاسبه offset
    const skip = (page - 1) * pageSize;
      const sql = queryBuilder.getSql();
  console.log('SQL Query:', sql);
  console.log('Parameters:', queryBuilder.getParameters());
    // اجرای query با count
    const [items, totalCount] = await queryBuilder
      .skip(skip)
      .take(pageSize)
      .getManyAndCount();
    
    return {
      items,
      totalCount,
      currentPage: page,
      pageSize,
    };
  }

  private applyFilter(
    queryBuilder: any,
    field: string,
    filter: ColumnFilterDto,
  ) {
    if(filter.value=="")
    {
      return;
    }
   var columnName ;
    if(field=='fullName')
    {
 const searchParam = `%${filter.value.replaceAll(" ","")}%`;

queryBuilder.andWhere(
  `(party.first_name ILIKE :search OR party.last_name ILIKE :search OR party.company_name ILIKE :search)`,
  { search: searchParam }
);
  return;
    }
    else
    {
columnName = this.getColumnName(field);
   if (!columnName) return;
    }
   
    
    const paramName = `${field}_${Date.now()}_${Math.random()}`;
    
    switch (filter.type) {
      case FilterType.CONTAINS:
        queryBuilder.andWhere(`party.${columnName} ILIKE :${paramName}`, {
          [paramName]: `%${filter.value}%`,
        });
        break;
        
      case FilterType.EQUALS:
        queryBuilder.andWhere(`party.${columnName} = :${paramName}`, {
          [paramName]: filter.value,
        });
        break;
        
      case FilterType.STARTS_WITH:
        queryBuilder.andWhere(`party.${columnName} ILIKE :${paramName}`, {
          [paramName]: `${filter.value}%`,
        });
        break;
        
      case FilterType.ENDS_WITH:
        queryBuilder.andWhere(`party.${columnName} ILIKE :${paramName}`, {
          [paramName]: `%${filter.value}`,
        });
        break;
        
      case FilterType.GREATER_THAN:
        queryBuilder.andWhere(`party.${columnName} > :${paramName}`, {
          [paramName]: parseFloat(filter.value),
        });
        break;
        
      case FilterType.LESS_THAN:
        queryBuilder.andWhere(`party.${columnName} < :${paramName}`, {
          [paramName]: parseFloat(filter.value),
        });
        break;
        
      case FilterType.BETWEEN:
        if (filter.secondValue) {
          queryBuilder.andWhere(
            `party.${columnName} BETWEEN :${paramName}_from AND :${paramName}_to`,
            {
              [`${paramName}_from`]: parseFloat(filter.value),
              [`${paramName}_to`]: parseFloat(filter.secondValue),
            },
          );
        }
        break;
    }
  }

  private getColumnName(field: string): string | null {
    const columnMap: Record<string, string> = {
      id: 'id',
      type: 'type',
      first_name: 'first_name',
      last_name: 'last_name',
      company_name: 'company_name',
      national_id: 'national_id',
      economic_code: 'economic_code',
      phone: 'phone',
      mobile: 'mobile',
      email: 'email',
      tafzil_code: 'tafzil_code',
      opening_balance: 'opening_balance',
      credit_limit: 'credit_limit',
      is_enabled: 'is_enabled',
      created_at: 'created_at',
    };
    
    return columnMap[field] || null;
  }

  private isValidColumn(field: string): boolean {
    return this.getColumnName(field) !== null;
  }
   async findAll(
    companyId: string,
    filtersDto: PartyFiltersDto,
  ): Promise<{
    items: Party[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // ایجاد QueryBuilder
    const queryBuilder = this.partyRepository
      .createQueryBuilder('party')
      .leftJoinAndSelect('party.addresses', 'addresses')
      .leftJoinAndSelect('party.bankAccounts', 'bankAccounts')

    // اعمال فیلترهای داینامیک
    this.partyFilterService.applyFilters(queryBuilder, filtersDto, companyId);

    // مرتب‌سازی
    const sortBy = filtersDto.sortBy || 'created_at';
    const sortOrder = filtersDto.sortOrder || 'DESC';
    queryBuilder.orderBy(`party.${sortBy}`, sortOrder);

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


  async findOne(id: string, companyId: string): Promise<Party> {
    const party = await this.partyRepository
      .createQueryBuilder('p')
      .where('p.id = :id', { id })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('p.addresses', 'addresses')
      .leftJoinAndSelect('p.bankAccounts', 'bankAccounts')
      .getOne();

    if (!party) {
      throw new NotFoundException('Party not found');
    }

    return party;
  }

  async findByType(companyId: string, type: string): Promise<Party[]> {
    return this.partyRepository
      .createQueryBuilder('p')
      .where('p.company_id = :companyId', { companyId })
      .andWhere('p.type = :type', { type })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .orderBy('p.first_name', 'ASC')
      .addOrderBy('p.company_name', 'ASC')
      .getMany();
  }

  async getCustomers(companyId: string): Promise<Party[]> {
    return this.findByType(companyId, 'individual');
  }

  async getVendors(companyId: string): Promise<Party[]> {
    return this.findByType(companyId, 'legal');
  }

   async update(
    id: string,
    updateDto: UpdatePartyDto,
    companyId: string,
    userId: string,
    fiscalPeriodId: string 
  ): Promise<Party> {
    await this.findOne(id, companyId);

    try {
      await this.dataSource.query(
        `SELECT public.update_party_with_opening(
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
          $16, $17, $18, $19, $20
        )`,
        [
          id,                                           // p_party_id
          userId,                                       // p_user_id
          updateDto.first_name ?? null,
          updateDto.last_name ?? null,
          updateDto.company_name ?? null,
          updateDto.national_id ?? null,
          updateDto.economic_code ?? null,
          updateDto.phone ?? null,
          updateDto.mobile ?? null,
          updateDto.email ?? null,
          updateDto.website ?? null,
          updateDto.tax_id ?? null,
          updateDto.vat_number ?? null,
          updateDto.credit_limit ?? null,
          updateDto.payment_terms ?? null,
          updateDto.notes ?? null,
          updateDto.balance_type ?? null,
          updateDto.opening_amount ?? null,
          updateDto.contra_type ?? null,
         fiscalPeriodId,
        ],
      );

      return this.findOne(id, companyId);
    } catch (error) {
      if (error) {
        throw new BadRequestException(`خطای دیتابیس: ${error}`);
      }
      throw error;
    }
  }

  async remove(id: string, companyId: string, userId: string): Promise<{ message: string }> {
    // از تابع hard delete استفاده می‌کنیم (در صورت تمایل به soft delete می‌توانید موجودی را غیرفعال کنید)
    try {
      await this.dataSource.query(`SELECT public.delete_party($1, $2)`, [id, userId]);
      return { message: 'شخص با موفقیت حذف شد' };
    } catch (error) {
      if (error) {
        throw new BadRequestException(`خطای دیتابیس: ${error}`);
      }
      throw error;
    }
  }

  private async checkPartyReferences(partyId: string, companyId: string): Promise<boolean> {
    // Check sales invoices
    const salesInvoices = await this.dataSource.query(
      `SELECT id FROM sales_invoices WHERE customer_id = $1 AND company_id = $2 AND is_enabled = true LIMIT 1`,
      [partyId, companyId],
    );
    if (salesInvoices.length) return true;

    // Check purchase invoices
    const purchaseInvoices = await this.dataSource.query(
      `SELECT id FROM purchase_invoices WHERE vendor_id = $1 AND company_id = $2 AND is_enabled = true LIMIT 1`,
      [partyId, companyId],
    );
    if (purchaseInvoices.length) return true;

    // Check payments
    const payments = await this.dataSource.query(
      `SELECT id FROM payments WHERE party_id = $1 AND company_id = $2 AND is_enabled = true LIMIT 1`,
      [partyId, companyId],
    );
    if (payments.length) return true;

    // Check journal items
    const journalItems = await this.dataSource.query(
      `SELECT id FROM journal_items WHERE party_id = $1 AND is_enabled = true LIMIT 1`,
      [partyId],
    );
    if (journalItems.length) return true;

    return false;
  }

  async getPartyBalance(partyId: string, companyId: string): Promise<any> {
    const party = await this.findOne(partyId, companyId);

    // Calculate sales invoices total (receivables)
    const salesTotal = await this.dataSource.query(
      `SELECT COALESCE(SUM(total_amount - paid_amount), 0) as total
       FROM sales_invoices
       WHERE customer_id = $1 AND company_id = $2 AND status IN ('issued', 'partial') AND is_enabled = true`,
      [partyId, companyId],
    );

    // Calculate purchase invoices total (payables)
    const purchaseTotal = await this.dataSource.query(
      `SELECT COALESCE(SUM(total_amount - paid_amount), 0) as total
       FROM purchase_invoices
       WHERE vendor_id = $1 AND company_id = $2 AND status IN ('received', 'partial') AND is_enabled = true`,
      [partyId, companyId],
    );

    return {
      party_id: partyId,
      party_name: party.company_name || `${party.first_name} ${party.last_name}`,
      party_type: party.type,
      opening_balance: party.opening_balance,
      receivables: parseFloat(salesTotal[0]?.total || 0),
      payables: parseFloat(purchaseTotal[0]?.total || 0),
      net_balance: party.opening_balance + parseFloat(salesTotal[0]?.total || 0) - parseFloat(purchaseTotal[0]?.total || 0),
    };
  }
   async getBalanceReport(
  companyId: string,
  fiscalPeriodId: string,
  type: 'debtor' | 'creditor',
  page: number = 1,
  pageSize: number = 20,
  ) {
     const result = await this.dataSource.query(
    `SELECT get_parties_balance_report($1, $2, $3, $4, $5) AS result`,
    [companyId, fiscalPeriodId, type, page, pageSize],
  );
    const data = result[0]?.result;
    if (!data?.success) throw new BadRequestException(data?.message || 'خطا');
    return data;
  }
}