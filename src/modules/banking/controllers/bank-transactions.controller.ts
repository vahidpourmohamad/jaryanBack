import {
  Controller,
  Get,
  Post,
  Body,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { BankTransactionsService } from '../services/bank-transactions.service';
import { CreateBankTransactionDto } from '../dto/create-bank-transaction.dto';
import { BankTransactionFiltersDto } from '../dto/bank-transaction-filters.dto';
import { BankStatementFiltersDto } from '../dto/bank-statement-filters.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Bank Transactions')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('bank-transactions')
export class BankTransactionsController {
  constructor(private readonly bankTransactionsService: BankTransactionsService) {}

  /**
   * ایجاد تراکنش بانکی جدید
   * نیاز به مجوز: banking:transaction
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @RequirePermissions('banking:transaction')
  @ApiOperation({ summary: 'ایجاد تراکنش بانکی' })
  @ApiResponse({ status: 201, description: 'تراکنش بانکی ایجاد شد' })
  create(
    @Body() createDto: CreateBankTransactionDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.bankTransactionsService.create(createDto, companyId, userId);
  }

  /**
   * دریافت لیست تراکنش‌های بانکی با فیلتر
   * نیاز به مجوز: bank:view
   */
  @Post('filter')
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت تراکنش‌های بانکی با فیلتر' })
  @ApiResponse({ status: 200, description: 'لیست تراکنش‌ها' })
  findAll(
    @CurrentCompany() companyId: string,
    @Body() filters: BankTransactionFiltersDto,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.bankTransactionsService.findAllFiltered(
      companyId,
      filters,
      fiscalId,
    );
  }

  /**
   * دریافت صورت حساب بانکی با صفحه‌بندی
   * نیاز به مجوز: report:bank_account_report
   */
  @Post('statement')
  @RequirePermissions('report:bank_account_report')
  @ApiOperation({ summary: 'دریافت صورت حساب بانکی' })
  @ApiResponse({ status: 200, description: 'صورت حساب بانکی' })
  async getStatement(
    @CurrentCompany() companyId: string,
    @Body() filters: BankStatementFiltersDto,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.bankTransactionsService.getAccountStatement(
      companyId,
      filters,
      fiscalId,
    );
  }

  /**
   * دریافت تراکنش‌ها بر اساس مرجع
   * نیاز به مجوز: bank:view
   */
  @Get('reference/:referenceType/:referenceId')
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت تراکنش‌ها بر اساس مرجع' })
  @ApiResponse({ status: 200, description: 'لیست تراکنش‌ها' })
  findByReference(
    @Param('referenceType') referenceType: string,
    @Param('referenceId') referenceId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.bankTransactionsService.findByReference(
      referenceType,
      referenceId,
      companyId,
    );
  }

  /**
   * دریافت تراکنش بانکی با شناسه
   * نیاز به مجوز: bank:view
   */
  @Get(':id')
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت تراکنش بانکی با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات تراکنش' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.bankTransactionsService.findOne(id, companyId);
  }
}