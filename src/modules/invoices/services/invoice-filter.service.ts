// src/modules/invoices/services/invoice-filter.service.ts
import { Injectable } from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';
import { Invoice } from '../entities/invoice.entity';
import { FilterConditionDto, InvoiceFiltersDto } from '../dto/invoice-filters.dto';
import moment from 'moment-jalaali';

@Injectable()
export class InvoiceFilterService {
  applyFilters(
    qb: SelectQueryBuilder<Invoice>,
    filters: InvoiceFiltersDto,
    companyId: string,
    fisicalId:string
  ): SelectQueryBuilder<Invoice> {
    qb.andWhere('invoice.company_id = :companyId', { companyId });
    qb.andWhere('invoice.is_enabled = :enabled', { enabled: true });
 qb.andWhere('invoice.fiscal_period_id = :fisicalId', { fisicalId });

 

    if (filters.invoice_number) this.applyCondition(qb, 'invoice.invoice_number', filters.invoice_number);
    if (filters.journal_entry_number) this.applyCondition(qb, 'invoice.journal_entry_number', filters.journal_entry_number);
    if (filters.type) this.applyCondition(qb, 'invoice.type', filters.type);
    if (filters.date) this.applyJalaliDateCondition(qb, 'invoice.date', filters.date);
    if (filters.total_amount) this.applyCondition(qb, 'invoice.total_amount', filters.total_amount);
    if (filters.description) this.applyCondition(qb, 'invoice.description', filters.description);
    if (filters.party_name) this.applyCondition(qb, 'invoice.party_name', filters.party_name); // فیلد نمایشی شخص

    return qb;
  }

  private applyCondition(
    qb: SelectQueryBuilder<Invoice>,
    field: string,
    conditions: FilterConditionDto[],
  ) {
    for (let i = 0; i < conditions.length; i++) {
      const cond = conditions[i];
      const op = cond.operation?.toLowerCase() || 'contains';
      const param = `${field.replace(/\./g, '_')}_${i}_${Math.random().toString(36).substring(7)}`;

      switch (op) {



        case 'contains':
          qb.andWhere(`${field}::text ILIKE :${param}`, { [param]: `%${cond.value}%` });
          break;
        case 'equals':
          qb.andWhere(`${field} = :${param}`, { [param]: cond.value });
          break;
        case 'starts with':
          qb.andWhere(`${field}::text ILIKE :${param}`, { [param]: `${cond.value}%` });
          break;
        case 'ends with':
          qb.andWhere(`${field}::text ILIKE :${param}`, { [param]: `%${cond.value}` });
          break;
        case 'greater than':
          qb.andWhere(`${field} > :${param}`, { [param]: cond.value });
          break;
        case 'less than':
          qb.andWhere(`${field} < :${param}`, { [param]: cond.value });
          break;
        case 'between':
          if (cond.value && cond.value2) {
            qb.andWhere(`${field} BETWEEN :${param}_s AND :${param}_e`, {
              [`${param}_s`]: cond.value,
              [`${param}_e`]: cond.value2,
            });
          }
          break;
        default:
          qb.andWhere(`${field}::text ILIKE :${param}`, { [param]: `%${cond.value}%` });
      }
    }
  }
  
private applyJalaliDateCondition(
  qb: SelectQueryBuilder<Invoice>,
  field: string,
  conditions: FilterConditionDto[],
) {
  for (let i = 0; i < conditions.length; i++) {
    const cond = conditions[i];
    const value = cond.value?.toString() || '';
    const param = `${field.replace(/\./g, '_')}_${i}_${Math.random().toString(36).substring(7)}`;

    if (value.includes('*')) {
      // بازه تاریخی
      const dates = value.split('*');
      
      if (dates.length === 2 && dates[0] && dates[1]) {
        const startDate = moment(dates[0].trim(), 'jYYYY-jMM-jDD').format('YYYY-MM-DD');
        const endDate = moment(dates[1].trim(), 'jYYYY-jMM-jDD').format('YYYY-MM-DD');
        
        qb.andWhere(
          `${field}::date BETWEEN :${param}_start AND :${param}_end`,
          {
            [`${param}_start`]: startDate,
            [`${param}_end`]: endDate,
          },
        );
      }
    } else {
      // تک تاریخ
      const gregorianDate = moment(value.trim(), 'jYYYY-jMM-jDD').format('YYYY-MM-DD');
      
      qb.andWhere(`${field}::date = :${param}`, {
        [param]: gregorianDate,
      });
    }
  }
}
}