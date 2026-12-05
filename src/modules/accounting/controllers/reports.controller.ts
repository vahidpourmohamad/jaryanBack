import {
  Controller,
  Get,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { Response } from 'express';
import { ReportsService } from '../services/reports.service';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Financial Reports')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /**
   * دریافت تراز آزمایشی
   * نیاز به مجوز: report:trial_balance
   */
  @Get('trial-balance')
  @RequirePermissions('report:trial_balance')
  @ApiOperation({ summary: 'دریافت تراز آزمایشی' })
  @ApiQuery({ name: 'asOfDate', required: true, type: String, description: 'تاریخ گزارش (میلادی)' })
  @ApiResponse({ status: 200, description: 'تراز آزمایشی' })
  async getTrialBalance(
    @CurrentCompany() companyId: string,
    @Query('asOfDate') asOfDate: string,
  ) {
    return this.reportsService.getTrialBalance(companyId, new Date(asOfDate));
  }

  /**
   * دریافت صورت سود و زیان
   * نیاز به مجوز: report:income_statement
   */
  @Get('income-statement')
  @RequirePermissions('report:income_statement')
  @ApiOperation({ summary: 'دریافت صورت سود و زیان' })
  @ApiQuery({ name: 'startDate', required: true, type: String, description: 'تاریخ شروع' })
  @ApiQuery({ name: 'endDate', required: true, type: String, description: 'تاریخ پایان' })
  @ApiResponse({ status: 200, description: 'صورت سود و زیان' })
  async getIncomeStatement(
    @CurrentCompany() companyId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.reportsService.getIncomeStatement(
      companyId,
      new Date(startDate),
      new Date(endDate),
    );
  }

  /**
   * دریافت ترازنامه
   * نیاز به مجوز: report:balance_sheet
   */
  @Get('balance-sheet')
  @RequirePermissions('report:balance_sheet')
  @ApiOperation({ summary: 'دریافت ترازنامه' })
  @ApiQuery({ name: 'asOfDate', required: true, type: String, description: 'تاریخ گزارش (میلادی)' })
  @ApiResponse({ status: 200, description: 'ترازنامه' })
  async getBalanceSheet(
    @CurrentCompany() companyId: string,
    @Query('asOfDate') asOfDate: string,
  ) {
    return this.reportsService.getBalanceSheet(companyId, new Date(asOfDate));
  }

  /**
   * خروجی اکسل تراز آزمایشی
   * نیاز به مجوز: report:trial_balance
   */
  @Get('trial-balance/export')
  @RequirePermissions('report:trial_balance')
  @ApiOperation({ summary: 'خروجی اکسل تراز آزمایشی' })
  @ApiQuery({ name: 'asOfDate', required: true, type: String })
  @ApiResponse({ status: 200, description: 'فایل اکسل' })
  async exportTrialBalance(
    @CurrentCompany() companyId: string,
    @Query('asOfDate') asOfDate: string,
    @Res() res: Response,
  ) {
    const data = await this.reportsService.getTrialBalance(
      companyId,
      new Date(asOfDate),
    );
    const buffer = await this.reportsService.exportToExcel(data, 'Trial Balance');

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=trial-balance-${asOfDate}.xlsx`,
    );
    res.send(buffer);
  }
}