import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { PartiesService } from '../services/parties.service';
import { CreatePartyDto } from '../dto/create-party.dto';
import { UpdatePartyDto } from '../dto/update-party.dto';
import { PartyFiltersDto } from '../dto/party-filters.dto';
import { QueryPartiesDto } from '../dto/query-parties.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Parties')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('parties')
export class PartiesController {
  constructor(private readonly partiesService: PartiesService) {}

  /**
   * ایجاد شخص جدید (مشتری/فروشنده)
   * نیاز به مجوز: party:create
   */
  @Post()
  @RequirePermissions('party:create')
  @ApiOperation({ summary: 'Create a new party (customer/vendor)' })
  @ApiResponse({ status: 201, description: 'Party created successfully' })
  create(
    @Body() createDto: CreatePartyDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @CurrentFisical() fiscalPeriodId:string
  ) {
    return this.partiesService.create(createDto, companyId, userId,fiscalPeriodId);
  }

  /**
   * دریافت لیست اشخاص با فیلترهای داینامیک
   * نیاز به مجوز: party:view
   */
  @Post('filter')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'Get all journal entries with dynamic filters' })
  async filter(
    @CurrentCompany() companyId: string,
    @Body() filtersDto: PartyFiltersDto,
  ) {
    return this.findAll(companyId, filtersDto);
  }

  /**
   * دریافت گردش حساب شخص (ریز تراکنش‌ها)
   * نیاز به مجوز: party:view
   */
  @Get('/statement')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'Get party statement (turnover)' })
  getStatement(
    @CurrentCompany() companyId: string,
    @Query('party_id') partyId: string,
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
    @Query('page') page?: number,
    @Query('page_size') pageSize?: number,
  ) {
    return this.partiesService.getPartyStatement(
      companyId,
      partyId,
      startDate,
      endDate,
      page || 1,
      pageSize || 50,
    );
  }

  /**
   * دریافت لیست همه اشخاص با فیلتر
   * نیاز به مجوز: party:view
   */
  @Get()
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'Get all parties with filters' })
  findAll(
    @CurrentCompany() companyId: string,
    @Query() filters: PartyFiltersDto,
  ) {
    return this.partiesService.findAll(companyId, filters);
  }

  /**
   * گزارش مانده حساب اشخاص (بدهکار/بستانکار)
   * نیاز به مجوز: party:view
   */
  @Get('balance-report')
  @RequirePermissions('party:view')
  getReport(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalId: string,
    @Query('type') type: 'debtor' | 'creditor',
    @Query('page') page?: number,
    @Query('page_size') pageSize?: number,
  ) {
    return this.partiesService.getBalanceReport(
      companyId,
      fiscalId,
      type,
      page || 1,
      pageSize || 20,
    );
  }

  /**
   * دریافت لیست مشتریان
   * نیاز به مجوز: party:view
   */
  @Get('customers')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'Get all customers' })
  getCustomers(@CurrentCompany() companyId: string) {
    return this.partiesService.getCustomers(companyId);
  }

  /**
   * دریافت لیست فروشندگان
   * نیاز به مجوز: party:view
   */
  @Get('vendors')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'Get all vendors' })
  getVendors(@CurrentCompany() companyId: string) {
    return this.partiesService.getVendors(companyId);
  }

  // ==================== متدهای جستجو ====================

  /**
   * جستجوی پیشرفته در اشخاص
   * مثال: /parties/search?q=وحید&type=individual&limit=20
   * نیاز به مجوز: party:view
   */
  @Get('search')
  @RequirePermissions('party:view')
  @ApiOperation({
    summary: 'جستجوی پیشرفته در اشخاص',
    description:
      'جستجو در نام، نام خانوادگی، نام شرکت، تلفن، موبایل، ایمیل و کد ملی',
  })
  @ApiQuery({ name: 'q', required: true, description: 'عبارت جستجو (مثال: وحید، 0912، وحیدی)' })
  @ApiQuery({ name: 'type', required: false, enum: ['individual', 'legal'], description: 'نوع شخص' })
  @ApiQuery({ name: 'limit', required: false, description: 'تعداد نتایج (پیش‌فرض 20)' })
  @ApiQuery({ name: 'page', required: false, description: 'شماره صفحه (برای صفحه‌بندی)' })
  @ApiResponse({ status: 200, description: 'نتایج جستجو بازگردانده شد' })
  async searchParties(
    @CurrentCompany() companyId: string,
    @Query('q') searchTerm: string,
    @Query('type') type?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    if (!searchTerm) {
      return {
        items: [],
        total: 0,
        message: 'لطفاً عبارت جستجو را وارد کنید',
      };
    }

    // اگر page وجود داشته باشد، از صفحه‌بندی استفاده کن
    if (page) {
      const pageNum = parseInt(page, 10) || 1;
      const limitNum = parseInt(limit, 10) || 20;

      const [items, total] =
        await this.partiesService.searchPartiesWithPagination(
          companyId,
          searchTerm,
          type,
          pageNum,
          limitNum,
        );

      return {
        items,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      };
    }

    // بدون صفحه‌بندی
    const limitNum = parseInt(limit, 10) || 20;
    const items = await this.partiesService.searchParties(
      companyId,
      searchTerm,
      type,
      limitNum,
    );

    return {
      items,
      total: items.length,
      searchTerm,
    };
  }

  /**
   * جستجوی اشخاص با query پارامترهای پیشرفته
   * نیاز به مجوز: party:view
   */
  @Get('searchQuery')
  @RequirePermissions('party:view')
  async searchPartiesQuery(
    @CurrentCompany() companyId: string,
    @Query() queryDto: QueryPartiesDto,
  ) {
    // تبدیل filters از string به object
    if (queryDto.filters && typeof queryDto.filters === 'string') {
      queryDto.filters = JSON.parse(queryDto.filters);
    }

    return this.partiesService.searchPartiesQuery(queryDto, companyId);
  }

  /**
   * دریافت اطلاعات شخص از طریق شناسه تفصیل
   * نیاز به مجوز: party:view
   */
  @Get(':id/tafzil')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'Get bank account balance' })
  getOneByTafzilId(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.partiesService.getOneByTafzilId(id, companyId);
  }

  /**
   * جستجوی سریع برای Auto-complete
   * نیاز به مجوز: party:view
   */
  @Get('autocomplete')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'جستجوی سریع برای Auto-complete' })
  async autoComplete(
    @CurrentCompany() companyId: string,
    @Query('q') searchTerm: string,
  ) {
    const results = await this.partiesService.autoComplete(
      companyId,
      searchTerm,
      10,
    );
    return results;
  }

  /**
   * جستجو بر اساس شماره تماس
   * نیاز به مجوز: party:view
   */
  @Get('by-phone')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'جستجو بر اساس شماره تماس' })
  @ApiQuery({ name: 'phone', required: true, description: 'شماره تماس' })
  async findByPhone(
    @CurrentCompany() companyId: string,
    @Query('phone') phone: string,
  ) {
    const party = await this.partiesService.findByPhone(phone, companyId);
    return party || { message: 'شخصی با این شماره تماس یافت نشد' };
  }

  /**
   * جستجو بر اساس کد ملی
   * نیاز به مجوز: party:view
   */
  @Get('by-national-id')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'جستجو بر اساس کد ملی' })
  @ApiQuery({ name: 'nationalId', required: true, description: 'کد ملی' })
  async findByNationalId(
    @CurrentCompany() companyId: string,
    @Query('nationalId') nationalId: string,
  ) {
    const party = await this.partiesService.findByNationalId(
      nationalId,
      companyId,
    );
    return party || { message: 'شخصی با این کد ملی یافت نشد' };
  }

  /**
   * جستجو بر اساس ایمیل
   * نیاز به مجوز: party:view
   */
  @Get('by-email')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'جستجو بر اساس ایمیل' })
  @ApiQuery({ name: 'email', required: true, description: 'ایمیل' })
  async findByEmail(
    @CurrentCompany() companyId: string,
    @Query('email') email: string,
  ) {
    const party = await this.partiesService.findByEmail(email, companyId);
    return party || { message: 'شخصی با این ایمیل یافت نشد' };
  }

  /**
   * دریافت مانده حساب شخص (مطالبات/بدهی‌ها)
   * نیاز به مجوز: party:view
   */
  @Get(':id/balance')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'Get party balance (receivables/payables)' })
  getBalance(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.partiesService.getPartyBalance(id, companyId);
  }

  /**
   * دریافت اطلاعات یک شخص با شناسه
   * نیاز به مجوز: party:view
   */
  @Get(':id')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'Get party by id' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.partiesService.findOne(id, companyId);
  }

  /**
   * به‌روزرسانی اطلاعات شخص
   * نیاز به مجوز: party:update
   */
  @Patch(':id')
  @RequirePermissions('party:update')
  @ApiOperation({ summary: 'Update party' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdatePartyDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @CurrentFisical() fiscalPeriodId:string
  ) {
    return this.partiesService.update(id, updateDto, companyId, userId,fiscalPeriodId);
  }

  /**
   * حذف نرم شخص
   * نیاز به مجوز: party:delete
   */
  @Delete(':id')
  @RequirePermissions('party:delete')
  @ApiOperation({ summary: 'Soft delete party' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.partiesService.remove(id, companyId, userId);
  }
}