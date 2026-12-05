// bi.service.ts
import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class BiService {
  constructor(@InjectDataSource() private dataSource: DataSource) {}

  async getLiquiditySummary(companyId: string) {
    const result = await this.dataSource.query(
      `SELECT * FROM bi_liquidity_summary($1)`,
      [companyId],
    );
    return result[0].bi_liquidity_summary;
  }
  async getCashFlowSummary(companyId: string, fiscalPeriodId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_cash_flow_summary($1, $2)`,
    [companyId, fiscalPeriodId],
  );
  return result[0].bi_cash_flow_summary;
}
async getReceivablesAgingSummary(companyId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_receivables_aging_summary($1)`,
    [companyId],
  );
  return result[0].bi_receivables_aging_summary;
}
async getMonthlySalesTrend(companyId: string, fiscalPeriodId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_monthly_sales_trend($1, $2)`,
    [companyId, fiscalPeriodId],
  );
  return result[0].bi_monthly_sales_trend;
}

async getMonthlyPurchaseTrend(companyId: string, fiscalPeriodId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_monthly_purchase_trend($1, $2)`,
    [companyId, fiscalPeriodId],
  );
  return result[0].bi_monthly_purchase_trend;
}
async getGrossProfitMargin(companyId: string, fiscalPeriodId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_gross_profit_margin($1, $2)`,
    [companyId, fiscalPeriodId],
  );
  return result[0].bi_gross_profit_margin;
}
async getExpenseBreakdown(companyId: string, fiscalPeriodId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_expense_breakdown($1, $2)`,
    [companyId, fiscalPeriodId],
  );
  return result[0].bi_expense_breakdown;
}
async getTopCustomersSales(companyId: string, fiscalPeriodId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_top_customers_sales($1, $2)`,
    [companyId, fiscalPeriodId],
  );
  return result[0].bi_top_customers_sales;
}
async getTopProductsSales(companyId: string, fiscalPeriodId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_top_products_sales($1, $2)`,
    [companyId, fiscalPeriodId],
  );
  return result[0].bi_top_products_sales;
}
async getInventoryValueSummary(companyId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_inventory_value_summary($1)`,
    [companyId],
  );
  return result[0].bi_inventory_value_summary;
}
async getNetWorkingCapital(companyId: string, fiscalPeriodId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_net_working_capital($1, $2)`,
    [companyId, fiscalPeriodId],
  );
  return result[0].bi_net_working_capital;
}
async getInventoryTurnover(companyId: string, fiscalPeriodId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_inventory_turnover($1, $2)`,
    [companyId, fiscalPeriodId],
  );
  return result[0].bi_inventory_turnover;
}
async getIssuedChequesInTransit(companyId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_issued_checks_in_transit($1)`,
    [companyId],
  );
  return result[0].bi_issued_checks_in_transit;
}

async getReceivedChequesInTransit(companyId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_received_checks_in_transit($1)`,
    [companyId],
  );
  return result[0].bi_received_checks_in_transit;
}

async getBouncedCheques(companyId: string) {
  const result = await this.dataSource.query(
    `SELECT * FROM bi_bounced_checks($1)`,
    [companyId],
  );
  return result[0].bi_bounced_checks;
}
}