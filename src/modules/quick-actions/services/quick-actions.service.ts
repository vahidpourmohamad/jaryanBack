// src/modules/quick-actions/services/quick-actions.service.ts

import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  QuickPayrollDto, QuickExpenseDto, CashPaymentDto,
  PartnerWithdrawalDto, CashToBankDto,
} from '../dto/quick-action.dto';

@Injectable()
export class QuickActionsService {
  private readonly logger = new Logger(QuickActionsService.name);

  constructor(private readonly dataSource: DataSource) {}

  private async call(fn: string, payload: any): Promise<any> {
    const res = await this.dataSource.query(
      `SELECT public.${fn}($1::jsonb) AS result`,
      [JSON.stringify(payload)],
    );
    const result = res?.[0]?.result;
    if (!result?.success) {
      throw new BadRequestException({
        code: result?.code ?? 'UNKNOWN',
        message: result?.message ?? 'خطا',
        details: result,
      });
    }
    return result;
  }

  async getCategories(companyId: string) {
    const res = await this.dataSource.query(
      `SELECT public.get_quick_action_categories($1) AS result`, [companyId]);
    return res?.[0]?.result ?? [];
  }

  async getCashBox(companyId: string) {
    const res = await this.dataSource.query(
      `SELECT public.get_cash_box_summary($1) AS result`, [companyId]);
    return res?.[0]?.result ?? { success: false };
  }

  async payroll(dto: QuickPayrollDto, companyId: string, userId: string) {
    return this.call('process_quick_payroll', {
      company_id: companyId,
      employee_name: dto.employee_name,
      amount: dto.amount,
      payment_type: dto.payment_type ?? 'cash',
      bank_account_id: dto.bank_account_id ?? null,
      date: dto.date ?? null,
      created_by: userId,
    });
  }

  async expense(dto: QuickExpenseDto, companyId: string, userId: string) {
    return this.call('process_quick_expense', {
      company_id: companyId,
      preset_key: dto.preset_key,
      amount: dto.amount,
      description: dto.description ?? null,
      payment_type: dto.payment_type ?? 'cash',
      bank_account_id: dto.bank_account_id ?? null,
      date: dto.date ?? null,
      created_by: userId,
    });
  }

  async cashPayment(dto: CashPaymentDto, companyId: string, userId: string) {
    return this.call('process_cash_payment_to_party', {
      company_id: companyId,
      party_id: dto.party_id,
      amount: dto.amount,
      description: dto.description ?? null,
      date: dto.date ?? null,
      created_by: userId,
    });
  }

  async partnerWithdrawal(dto: PartnerWithdrawalDto, companyId: string, userId: string) {
    return this.call('process_partner_withdrawal', {
      company_id: companyId,
      partner_party_id: dto.partner_party_id,
      amount: dto.amount,
      description: dto.description ?? null,
      date: dto.date ?? null,
      created_by: userId,
    });
  }

  async cashToBank(dto: CashToBankDto, companyId: string, userId: string) {
    return this.call('process_cash_to_bank', {
      company_id: companyId,
      cash_box_id: dto.cash_box_id,
      bank_account_id: dto.bank_account_id,
      amount: dto.amount,
      description: dto.description ?? null,
      date: dto.date ?? null,
      created_by: userId,
    });
  }
}