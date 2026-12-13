// src/modules/quick-actions/controllers/quick-actions.controller.ts

import { Controller, Get, Post, Body, HttpCode } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiHeader, ApiOperation } from '@nestjs/swagger';

import { QuickActionsService } from '../services/quick-actions.service';
import {
  QuickPayrollDto, QuickExpenseDto, CashPaymentDto,
  PartnerWithdrawalDto, CashToBankDto,
} from '../dto/quick-action.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';

@ApiTags('Quick Actions')
@ApiBearerAuth()
@ApiHeader({ name: 'X-Company-ID', required: true })
@Controller('quick-actions')
export class QuickActionsController {
  constructor(private readonly service: QuickActionsService) {}

  @Get('categories')
  @ApiOperation({ summary: 'دسته‌بندی‌های عملیات سریع' })
  categories(@CurrentCompany() c: string) {
    return this.service.getCategories(c);
  }

  @Get('cash-box')
  @ApiOperation({ summary: 'خلاصه صندوق نقدی' })
  cashBox(@CurrentCompany() c: string) {
    return this.service.getCashBox(c);
  }

  @Post('payroll')
  @HttpCode(201)
  @ApiOperation({ summary: 'پرداخت حقوق' })
  payroll(@Body() dto: QuickPayrollDto, @CurrentCompany() c: string, @CurrentUser('id') u: string) {
    return this.service.payroll(dto, c, u);
  }

  @Post('expense')
  @HttpCode(201)
  @ApiOperation({ summary: 'ثبت هزینه سریع' })
  expense(@Body() dto: QuickExpenseDto, @CurrentCompany() c: string, @CurrentUser('id') u: string) {
    return this.service.expense(dto, c, u);
  }

  @Post('cash-payment')
  @HttpCode(201)
  @ApiOperation({ summary: 'پرداخت نقدی به شخص' })
  cashPayment(@Body() dto: CashPaymentDto, @CurrentCompany() c: string, @CurrentUser('id') u: string) {
    return this.service.cashPayment(dto, c, u);
  }

  @Post('partner-withdrawal')
  @HttpCode(201)
  @ApiOperation({ summary: 'برداشت شریک' })
  partnerWithdrawal(@Body() dto: PartnerWithdrawalDto, @CurrentCompany() c: string, @CurrentUser('id') u: string) {
    return this.service.partnerWithdrawal(dto, c, u);
  }

  @Post('cash-to-bank')
  @HttpCode(201)
  @ApiOperation({ summary: 'واریز صندوق به بانک' })
  cashToBank(@Body() dto: CashToBankDto, @CurrentCompany() c: string, @CurrentUser('id') u: string) {
    return this.service.cashToBank(dto, c, u);
  }
}