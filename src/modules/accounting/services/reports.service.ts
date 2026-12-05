import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as ExcelJS from 'exceljs';

@Injectable()
export class ReportsService {
  constructor(
    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  async getTrialBalance(companyId: string, asOfDate: Date): Promise<any[]> {
    const result = await this.dataSource.query(
      `SELECT 
        a.code,
        a.name,
        COALESCE(SUM(CASE WHEN je.date <= $2 THEN ji.debit ELSE 0 END), 0) as total_debit,
        COALESCE(SUM(CASE WHEN je.date <= $2 THEN ji.credit ELSE 0 END), 0) as total_credit
      FROM accounts a
      LEFT JOIN journal_items ji ON ji.account_id = a.id AND ji.is_enabled = true
      LEFT JOIN journal_entries je ON je.id = ji.journal_entry_id AND je.status = 'posted'
      WHERE a.company_id = $1 AND a.is_enabled = true
      GROUP BY a.id, a.code, a.name
      ORDER BY a.code`,
      [companyId, asOfDate],
    );
    return result;
  }

  async getIncomeStatement(
    companyId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<any> {
    const revenue = await this.dataSource.query(
      `SELECT 
        a.code,
        a.name,
        COALESCE(SUM(ji.credit - ji.debit), 0) as amount
      FROM accounts a
      LEFT JOIN journal_items ji ON ji.account_id = a.id AND ji.is_enabled = true
      LEFT JOIN journal_entries je ON je.id = ji.journal_entry_id AND je.status = 'posted'
      WHERE a.company_id = $1 
        AND a.is_enabled = true
        AND a.type_id IN (SELECT id FROM account_types WHERE code = 'REVENUE')
        AND je.date BETWEEN $2 AND $3
      GROUP BY a.id, a.code, a.name
      ORDER BY a.code`,
      [companyId, startDate, endDate],
    );

    const expenses = await this.dataSource.query(
      `SELECT 
        a.code,
        a.name,
        COALESCE(SUM(ji.debit - ji.credit), 0) as amount
      FROM accounts a
      LEFT JOIN journal_items ji ON ji.account_id = a.id AND ji.is_enabled = true
      LEFT JOIN journal_entries je ON je.id = ji.journal_entry_id AND je.status = 'posted'
      WHERE a.company_id = $1 
        AND a.is_enabled = true
        AND a.type_id IN (SELECT id FROM account_types WHERE code IN ('EXPENSE', 'COGS'))
        AND je.date BETWEEN $2 AND $3
      GROUP BY a.id, a.code, a.name
      ORDER BY a.code`,
      [companyId, startDate, endDate],
    );

    const totalRevenue = revenue.reduce((sum, r) => sum + parseFloat(r.amount), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const netIncome = totalRevenue - totalExpenses;

    return {
      revenue,
      expenses,
      total_revenue: totalRevenue,
      total_expenses: totalExpenses,
      net_income: netIncome,
      period: { startDate, endDate },
    };
  }

  async getBalanceSheet(companyId: string, asOfDate: Date): Promise<any> {
    const assets = await this.dataSource.query(
      `SELECT 
        a.code,
        a.name,
        COALESCE(SUM(ji.debit - ji.credit), 0) as balance
      FROM accounts a
      LEFT JOIN journal_items ji ON ji.account_id = a.id AND ji.is_enabled = true
      LEFT JOIN journal_entries je ON je.id = ji.journal_entry_id AND je.status = 'posted' AND je.date <= $2
      WHERE a.company_id = $1 
        AND a.is_enabled = true
        AND a.type_id IN (SELECT id FROM account_types WHERE code = 'ASSET')
      GROUP BY a.id, a.code, a.name
      ORDER BY a.code`,
      [companyId, asOfDate],
    );

    const liabilities = await this.dataSource.query(
      `SELECT 
        a.code,
        a.name,
        COALESCE(SUM(ji.credit - ji.debit), 0) as balance
      FROM accounts a
      LEFT JOIN journal_items ji ON ji.account_id = a.id AND ji.is_enabled = true
      LEFT JOIN journal_entries je ON je.id = ji.journal_entry_id AND je.status = 'posted' AND je.date <= $2
      WHERE a.company_id = $1 
        AND a.is_enabled = true
        AND a.type_id IN (SELECT id FROM account_types WHERE code = 'LIABILITY')
      GROUP BY a.id, a.code, a.name
      ORDER BY a.code`,
      [companyId, asOfDate],
    );

    const equity = await this.dataSource.query(
      `SELECT 
        a.code,
        a.name,
        COALESCE(SUM(ji.credit - ji.debit), 0) as balance
      FROM accounts a
      LEFT JOIN journal_items ji ON ji.account_id = a.id AND ji.is_enabled = true
      LEFT JOIN journal_entries je ON je.id = ji.journal_entry_id AND je.status = 'posted' AND je.date <= $2
      WHERE a.company_id = $1 
        AND a.is_enabled = true
        AND a.type_id IN (SELECT id FROM account_types WHERE code = 'EQUITY')
      GROUP BY a.id, a.code, a.name
      ORDER BY a.code`,
      [companyId, asOfDate],
    );

    const totalAssets = assets.reduce((sum, a) => sum + parseFloat(a.balance), 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + parseFloat(l.balance), 0);
    const totalEquity = equity.reduce((sum, e) => sum + parseFloat(e.balance), 0);

    return {
      assets,
      liabilities,
      equity,
      total_assets: totalAssets,
      total_liabilities: totalLiabilities,
      total_equity: totalEquity,
      as_of_date: asOfDate,
    };
  }

 async exportToExcel(data: any, sheetName: string): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);

  if (data.length > 0) {
    const headers = Object.keys(data[0]);
    worksheet.addRow(headers);

    data.forEach(row => {
      worksheet.addRow(Object.values(row));
    });

    worksheet.columns.forEach(column => {
      column.width = 20;
    });
  }

  const uint8Array = await workbook.xlsx.writeBuffer();
  return Buffer.from(uint8Array);
}
}