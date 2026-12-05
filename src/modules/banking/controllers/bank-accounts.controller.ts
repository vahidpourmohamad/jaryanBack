import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { BankAccountsService } from '../services/bank-accounts.service';
import { CreateBankAccountDto } from '../dto/create-bank-account.dto';
import { UpdateBankAccountDto } from '../dto/update-bank-account.dto';
import { BankAccountFiltersDto } from '../dto/bank-account-filters.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { CurrentFisical } from 'src/common/decorators/fisical.decorator';

@ApiTags('Bank Accounts')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('bank-accounts')
export class BankAccountsController {
  constructor(private readonly bankAccountsService: BankAccountsService) {}

  /**
   * ایجاد حساب بانکی جدید
   * نیاز به مجوز: bank:create
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('bank:create')
  @ApiOperation({ summary: 'ایجاد حساب بانکی جدید' })
  @ApiResponse({ status: 201, description: 'حساب بانکی ایجاد شد' })
  create(
    @Body() createDto: CreateBankAccountDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @CurrentFisical() fisicalPeriodId:string
  ) {
    return this.bankAccountsService.create(createDto, companyId, userId,fisicalPeriodId);
  }

  /**
   * دریافت لیست حساب‌های بانکی
   * نیاز به مجوز: bank:view
   */
  @Get()
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت لیست حساب‌های بانکی' })
  @ApiResponse({ status: 200, description: 'لیست حساب‌های بانکی' })
  findAll(
    @CurrentCompany() companyId: string,
    @Query() filters: BankAccountFiltersDto,
  ) {
    return this.bankAccountsService.findAll(companyId, filters);
  }

  /**
   * دریافت حساب بانکی پیش‌فرض
   * نیاز به مجوز: bank:view
   */
  @Get('default')
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت حساب بانکی پیش‌فرض' })
  @ApiResponse({ status: 200, description: 'حساب بانکی پیش‌فرض' })
  getDefault(@CurrentCompany() companyId: string) {
    return this.bankAccountsService.getDefaultAccount(companyId);
  }

  /**
   * دریافت مانده حساب بانکی
   * نیاز به مجوز: bank:view
   */
  @Get(':id/balance')
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت مانده حساب بانکی' })
  @ApiResponse({ status: 200, description: 'مانده حساب' })
  getBalance(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.bankAccountsService.getBalance(id, companyId);
  }

  /**
   * دریافت حساب بانکی از طریق شناسه تفصیل
   * نیاز به مجوز: bank:view
   */
  @Get(':id/tafzil')
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت حساب بانکی از طریق تفصیل' })
  @ApiResponse({ status: 200, description: 'اطلاعات حساب بانکی' })
  getOneByTafzilId(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.bankAccountsService.getOneByTafzilId(id, companyId);
  }

  /**
   * دریافت حساب بانکی با شناسه
   * نیاز به مجوز: bank:view
   */
  @Get(':id')
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت حساب بانکی با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات حساب بانکی' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.bankAccountsService.findOne(id, companyId);
  }

  /**
   * به‌روزرسانی حساب بانکی
   * نیاز به مجوز: bank:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('bank:update')
  @ApiOperation({ summary: 'به‌روزرسانی حساب بانکی' })
  @ApiResponse({ status: 200, description: 'حساب بانکی به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateBankAccountDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @CurrentFisical() fiscalPeriodId:string
  ) {
    return this.bankAccountsService.update(id, updateDto, companyId, userId,fiscalPeriodId);
  }

  /**
   * غیرفعال‌سازی حساب بانکی (حذف نرم)
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: bank:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('bank:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی حساب بانکی (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'حساب بانکی غیرفعال شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.bankAccountsService.remove(id, companyId, userId);
  }
}