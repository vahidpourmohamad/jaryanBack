import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { ExpensesService } from '../services/expenses.service';
import { CreateExpenseDto } from '../dto/create-expense.dto';
import { UpdateExpenseDto } from '../dto/update-expense.dto';
import { ExpenseFiltersDto } from '../dto/expense-filters.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Expenses')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  /**
   * ایجاد سند هزینه/درآمد جدید
   * نیاز به مجوز: expense:create
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @RequirePermissions('expense:create')
  @ApiOperation({ summary: 'ایجاد سند هزینه/درآمد جدید' })
  @ApiResponse({ status: 201, description: 'سند ایجاد شد' })
  create(
    @Body() createDto: CreateExpenseDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.expensesService.create(createDto, companyId, userId);
  }

  /**
   * دریافت لیست هزینه‌ها/درآمدها با فیلتر
   * نیاز به مجوز: expense:view
   */
  @Post('filter')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('expense:view')
  @ApiOperation({ summary: 'دریافت هزینه‌ها با فیلتر' })
  @ApiResponse({ status: 200, description: 'لیست هزینه‌ها' })
  async findAll(
    @CurrentCompany() companyId: string,
    @Body() filtersDto: ExpenseFiltersDto,
    @CurrentFisical() fiscalId: string,
  ) {
    return this.expensesService.findAll(companyId, filtersDto, fiscalId);
  }

  /**
   * تکمیل سند (ثبت در حسابداری)
   * نیاز به مجوز: expense:create
   */
  @Post(':id/complete')
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @RequirePermissions('expense:create')
  @ApiOperation({ summary: 'تکمیل سند (ثبت در حسابداری)' })
  @ApiResponse({ status: 200, description: 'سند تکمیل شد' })
  complete(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.expensesService.complete(id, companyId, userId);
  }

  /**
   * لغو سند
   * نیاز به مجوز: expense:delete
   */
  @Post(':id/cancel')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('expense:delete')
  @ApiOperation({ summary: 'لغو سند' })
  @ApiResponse({ status: 200, description: 'سند لغو شد' })
  cancel(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.expensesService.cancel(id, companyId, userId);
  }

  /**
   * دریافت سند بر اساس شماره سند حسابداری
   * نیاز به مجوز: expense:view
   */
  @Get('journal/:journalEntryId')
  @RequirePermissions('expense:view')
  @ApiOperation({ summary: 'دریافت سند بر اساس شماره سند حسابداری' })
  @ApiParam({ name: 'journalEntryId', description: 'شناسه سند حسابداری' })
  @ApiResponse({ status: 200, description: 'اطلاعات سند' })
  findOneByJournalEntryId(
    @Param('journalEntryId') journalEntryId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.expensesService.findOneByjournalEntryId(
      journalEntryId,
      companyId,
    );
  }

  /**
   * دریافت آیتم‌های هزینه یک سند
   * نیاز به مجوز: expense:view
   */
  @Get(':id/expense-items')
  @RequirePermissions('expense:view')
  @ApiOperation({ summary: 'دریافت آیتم‌های هزینه سند' })
  @ApiParam({ name: 'id', description: 'شناسه سند' })
  @ApiResponse({ status: 200, description: 'آیتم‌های هزینه' })
  findExpenseItemsByExpenseId(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.expensesService.findExpenseItemsByExpenseId(id, companyId);
  }

  /**
   * دریافت آیتم‌های پرداخت یک سند
   * نیاز به مجوز: expense:view
   */
  @Get(':id/payment-items')
  @RequirePermissions('expense:view')
  @ApiOperation({ summary: 'دریافت آیتم‌های پرداخت سند' })
  @ApiParam({ name: 'id', description: 'شناسه سند' })
  @ApiResponse({ status: 200, description: 'آیتم‌های پرداخت' })
  findPaymentItemsByExpenseId(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.expensesService.findPaymentItemsByExpenseId(id, companyId);
  }

  /**
   * دریافت یک سند با شناسه
   * نیاز به مجوز: expense:view
   */
  @Get(':id')
  @RequirePermissions('expense:view')
  @ApiOperation({ summary: 'دریافت سند با شناسه' })
  @ApiParam({ name: 'id', description: 'شناسه سند' })
  @ApiResponse({ status: 200, description: 'اطلاعات سند' })
  findOne(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.expensesService.findOne(id, companyId);
  }

  /**
   * ویرایش سند هزینه/درآمد
   * نیاز به مجوز: expense:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('expense:update')
  @ApiOperation({ summary: 'ویرایش سند هزینه/درآمد' })
  @ApiParam({ name: 'id', description: 'شناسه سند' })
  @ApiResponse({ status: 200, description: 'سند ویرایش شد' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateExpenseDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.expensesService.updateExpense(id, updateDto, companyId, userId);
  }

  /**
   * حذف فیزیکی سند
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: expense:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('expense:delete')
  @ApiOperation({ summary: 'حذف فیزیکی سند' })
  @ApiParam({ name: 'id', description: 'شناسه سند' })
  @ApiResponse({ status: 200, description: 'سند حذف شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.expensesService.deleteExpensePhysical(id, companyId, userId);
  }
}