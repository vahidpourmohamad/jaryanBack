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
  ApiQuery,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { AccountsService } from '../services/accounts.service';
import { CreateAccountDto } from '../dto/create-account.dto';
import { UpdateAccountDto } from '../dto/update-account.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { DataSource } from 'typeorm';

@ApiTags('Chart of Accounts')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService,  private dataSource: DataSource) {}

  /**
   * ایجاد حساب جدید
   * ADMIN و ACCOUNTANT می‌توانند حساب بسازند
   * نیاز به مجوز: account:create
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('account:create')
  @ApiOperation({ summary: 'ایجاد حساب جدید' })
  @ApiResponse({ status: 201, description: 'حساب با موفقیت ایجاد شد' })
  create(
    @Body() createAccountDto: CreateAccountDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.accountsService.create(createAccountDto, companyId, userId);
  }

  /**
   * دریافت لیست همه حساب‌ها
   * همه کاربران عضو شرکت می‌توانند حساب‌ها را ببینند
   * نیاز به مجوز: account:view
   */
  @Get()
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت لیست حساب‌ها' })
  @ApiQuery({ name: 'type', required: false })
  @ApiResponse({ status: 200, description: 'لیست حساب‌ها' })
  findAll(@CurrentCompany() companyId: string, @Query('type') type?: string) {
    return this.accountsService.findAll(companyId, type);
  }

  /**
   * دریافت لیست حساب‌های هزینه
   * نیاز به مجوز: account:view
   */
  @Get('expenseaccounts')
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت حساب‌های هزینه' })
  @ApiResponse({ status: 200, description: 'لیست حساب‌های هزینه' })
  findExpenseAccounts(@CurrentCompany() companyId: string) {
    return this.accountsService.findExpenseAccounts(companyId);
  }

  /**
   * دریافت لیست حساب‌های درآمد
   * نیاز به مجوز: account:view
   */
  @Get('incomeaccounts')
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت حساب‌های درآمد' })
  @ApiResponse({ status: 200, description: 'لیست حساب‌های درآمد' })
  findIncomeAccounts(@CurrentCompany() companyId: string) {
    return this.accountsService.findIncomeAccounts(companyId);
  }

  /**
   * دریافت نمودار حساب‌ها
   * نیاز به مجوز: account:view
   */
  @Get('chart')
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت نمودار حساب‌ها' })
  @ApiResponse({ status: 200, description: 'نمودار حساب‌ها' })
  getChart(@CurrentCompany() companyId: string) {
    return this.accountsService.getChartOfAccounts(companyId);
  }
  
  @Get(':accountId/tafzil-type')
@ApiOperation({ summary: 'نوع تفضیل مورد نیاز حساب (سبک)' })
@ApiParam({ name: 'accountId' })
async getTafzilType(
  @Param('accountId', new ParseUUIDPipe()) accountId: string,
  @CurrentCompany() companyId: string,
) {
       const res = await this.dataSource.query(
      `SELECT public.get_account_tafzil_type($1, $2) AS result`,
      [companyId, accountId],
    );
    return res?.[0]?.result ?? {
      success: false,
      requires_tafzil: false,
    };

}
  /**
   * دریافت درخت حساب‌ها (سلسله‌مراتبی)
   * نیاز به مجوز: account:view
   */
  @Get('tree')
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت درخت حساب‌ها' })
  @ApiResponse({ status: 200, description: 'درخت حساب‌ها' })
  getTree(@CurrentCompany() companyId: string) {
    return this.accountsService.getAccountTree(companyId);
  }

  /**
   * دریافت یک حساب با شناسه
   * نیاز به مجوز: account:view
   */
  @Get(':id')
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت حساب با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات حساب' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.accountsService.findOne(id, companyId);
  }

  /**
   * به‌روزرسانی حساب
   * نیاز به مجوز: account:update
   */
  @Patch(':id')
  @RequirePermissions('account:update')
  @ApiOperation({ summary: 'به‌روزرسانی حساب' })
  @ApiResponse({ status: 200, description: 'حساب به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateAccountDto: UpdateAccountDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.accountsService.update(id, updateAccountDto, companyId, userId);
  }

  /**
   * غیرفعال‌سازی حساب (حذف نرم)
   * فقط ADMIN می‌تواند حساب را غیرفعال کند
   * نیاز به مجوز: account:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('account:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی حساب (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'حساب غیرفعال شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.accountsService.remove(id, companyId, userId);
  }
}