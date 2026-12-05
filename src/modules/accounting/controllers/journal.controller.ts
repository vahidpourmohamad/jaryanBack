import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Put,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { JournalService } from '../services/journal.service';
import { CreateJournalEntryDto } from '../dto/create-journal-entry.dto';
import { UpdateJournalEntryDto } from '../dto/update-journal-entry.dto';
import { JournalFiltersDto } from '../dto/journal-filters.dto';
import { profitLossDto } from '../dto/profit-loss-dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Journal Entries')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('journal')
export class JournalController {
  constructor(private readonly journalService: JournalService) {}

  /**
   * ایجاد سند حسابداری جدید (پیش‌نویس)
   * ADMIN و ACCOUNTANT می‌توانند سند بسازند
   * نیاز به مجوز: journal:create
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('journal:create')
  @ApiOperation({ summary: 'ایجاد سند حسابداری (پیش‌نویس)' })
  @ApiResponse({ status: 201, description: 'سند با موفقیت ایجاد شد' })
  create(
    @Body() createJournalEntryDto: CreateJournalEntryDto,
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalPeriodId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.journalService.createOrUpdateJournalEntry(
      createJournalEntryDto,
      userId,
      companyId,
      fisicalPeriodId,
    );
  }

  /**
   * به‌روزرسانی سند حسابداری
   * نیاز به مجوز: journal:update
   */
  @Put(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('journal:update')
  @ApiOperation({ summary: 'به‌روزرسانی سند حسابداری' })
  @ApiResponse({ status: 200, description: 'سند به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateJournalEntryDto,
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalPeriodId: string,
    @CurrentUser('id') userId: string,
  ) {
    dto.entry_id = id;
    return this.journalService.createOrUpdateJournalEntry(
      dto,
      userId,
      companyId,
      fisicalPeriodId,
      true,
    );
  }

  /**
   * دریافت لیست اسناد با فیلترهای داینامیک
   * نیاز به مجوز: journal:view
   */
  @Post('filter')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('journal:view')
  @ApiOperation({ summary: 'دریافت اسناد با فیلتر' })
  @ApiResponse({ status: 200, description: 'لیست اسناد' })
  async findAll(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalPeriodId: string,
    @Body() filtersDto: JournalFiltersDto,
  ) {
    return this.journalService.findAll(companyId, filtersDto, fiscalPeriodId);
  }

  /**
   * خروجی اکسل اسناد
   * نیاز به مجوز: journal:view
   */
  @Get('export')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('journal:view')
  @ApiOperation({ summary: 'خروجی اکسل اسناد' })
  async export(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fiscalPeriodId: string,
    @Query() filtersDto: JournalFiltersDto,
  ) {
    const data = await this.journalService.findAllForExport(
      companyId,
      filtersDto,
      fiscalPeriodId,
    );
    return { data };
  }

  /**
   * گزارش سود و زیان
   * نیاز به مجوز: report:income_statement
   */
  @Post('profitLoss')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('report:income_statement')
  @ApiOperation({ summary: 'گزارش سود و زیان' })
  async profitLoss(
    @CurrentCompany() companyId: string,
    @Body() profitLoss: profitLossDto,
  ) {
    return this.journalService.profitLoss(companyId, profitLoss);
  }

  /**
   * تراز آزمایشی
   * نیاز به مجوز: report:trial_balance
   */
  @Get('trial-balance')
  @RequirePermissions('report:trial_balance')
  @ApiOperation({ summary: 'تراز آزمایشی' })
  @ApiResponse({ status: 200, description: 'تراز آزمایشی' })
  getTrialBalance(
    @CurrentCompany() companyId: string,
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
  ) {
    return this.journalService.getTrialBalanceTree(
      companyId,
      startDate,
      endDate,
    );
  }

  /**
   * دفتر روزنامه
   * نیاز به مجوز: report:journal_book
   */
  @Get('general-journal')
  @RequirePermissions('report:journal_book')
  @ApiOperation({ summary: 'دفتر روزنامه' })
  getGeneralJournal(
    @CurrentCompany() companyId: string,
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
    @Query('page') page?: number,
    @Query('page_size') pageSize?: number,
    @Query('account_id') accountId?: string,
    @Query('tafzil_id') tafzilId?: string,
  ) {
    return this.journalService.getGeneralJournal(
      companyId,
      startDate,
      endDate,
      page || 1,
      pageSize || 50,
      accountId,
      tafzilId,
    );
  }

  /**
   * ترازنامه ساده
   * نیاز به مجوز: report:balance_sheet
   */
  @Get('balance-sheet')
  @RequirePermissions('report:balance_sheet')
  @ApiOperation({ summary: 'ترازنامه ساده' })
  getBalanceSheet(
    @CurrentCompany() companyId: string,
    @Query('end_date') endDate: string,
  ) {
    return this.journalService.getBalanceSheet(companyId, endDate);
  }

  /**
   * ترازنامه درختی
   * نیاز به مجوز: report:balance_sheet
   */
  @Get('balance-sheet-tree')
  @RequirePermissions('report:balance_sheet')
  @ApiOperation({ summary: 'ترازنامه درختی' })
  getBalanceSheetTree(
    @CurrentCompany() companyId: string,
    @Query('end_date') endDate: string,
  ) {
    return this.journalService.getBalanceSheetTree(companyId, endDate);
  }

  /**
   * ثبت نهایی سند
   * نیاز به مجوز: journal:post
   */
  @Post(':id/post')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('journal:post')
  @ApiOperation({ summary: 'ثبت نهایی سند' })
  post(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.journalService.post(id, companyId, userId);
  }

  /**
   * برگشت سند ثبت‌شده
   * نیاز به مجوز: journal:post
   */
  @Post(':id/reverse')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('journal:post')
  @ApiOperation({ summary: 'برگشت سند ثبت‌شده' })
  reverse(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.journalService.reverse(id, companyId, userId);
  }

  /**
   * مرور حساب‌ها
   * نیاز به مجوز: report:account_review
   */
  @Get('account-browser')
  @RequirePermissions('report:account_review')
  @ApiOperation({ summary: 'مرور حساب‌ها' })
  getAccountBrowser(
    @CurrentCompany() companyId: string,
    @Query('end_date') endDate: string,
    @Query('account_id') accountId?: string,
    @Query('tafzil_id') tafzilId?: string,
    @Query('page') page?: number,
    @Query('page_size') pageSize?: number,
  ) {
    return this.journalService.getAccountBrowser(
      companyId,
      endDate,
      accountId,
      tafzilId,
      page || 1,
      pageSize || 50,
    );
  }

  /**
   * تراکنش‌های یک حساب/تفصیل
   * نیاز به مجوز: report:account_review
   */
  @Get('account-transactions')
  @RequirePermissions('report:account_review')
  @ApiOperation({ summary: 'تراکنش‌های یک حساب/تفصیل' })
  getAccountTransactions(
    @CurrentCompany() companyId: string,
    @Query('account_id') accountId: string,
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
    @Query('tafzil_id') tafzilId?: string,
  ) {
    return this.journalService.getAccountTransactions(
      companyId,
      accountId,
      startDate,
      endDate,
      tafzilId,
    );
  }

  /**
   * سلسله‌مراتب حساب‌ها
   * نیاز به مجوز: report:account_review
   */
  @Get('account-hierarchy')
  @RequirePermissions('report:account_review')
  async getAccountHierarchy(
    @CurrentCompany() companyId: string,
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
  ) {
    return this.journalService.getAccountHierarchy(
      companyId,
      startDate,
      endDate,
    );
  }

  /**
   * دفتر کل
   * نیاز به مجوز: report:general_ledger
   */
  @Get('general-ledger')
  @RequirePermissions('report:general_ledger')
  @ApiOperation({ summary: 'دفتر کل' })
  getGeneralLedger(
    @CurrentCompany() companyId: string,
    @Query('account_id') accountId: string,
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
    @Query('page') page?: number,
    @Query('page_size') pageSize?: number,
  ) {
    return this.journalService.getGeneralLedger(
      companyId,
      accountId,
      startDate,
      endDate,
      page || 1,
      pageSize || 50,
    );
  }

  /**
   * دریافت یک سند با شناسه
   * نیاز به مجوز: journal:view
   */
  @Get(':id')
  @RequirePermissions('journal:view')
  @ApiOperation({ summary: 'دریافت سند با شناسه' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.journalService.findOne(id, companyId);
  }
}