// src/modules/cheques/services/cheque-filter.service.ts
import { Injectable } from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';
import { Cheque } from '../entities/cheque.entity';
import { FilterConditionDto, ChequeFiltersDto } from '../dto/cheque-filters.dto';
import moment from 'moment-jalaali';
@Injectable()
export class ChequeFilterService {
  
  /**
   * اعمال فیلترهای داینامیک روی QueryBuilder
   */
  applyFilters(
    queryBuilder: SelectQueryBuilder<Cheque>,
    filters: ChequeFiltersDto,
    companyId: string,
    fiscalId:string
  ): SelectQueryBuilder<Cheque> {
    // فیلتر شرکت
    queryBuilder.andWhere('cheque.company_id = :companyId', { companyId });
    queryBuilder.andWhere('cheque.is_enabled = :enabled', { enabled: true });
     queryBuilder.andWhere('cheque.fiscal_period_id = :fiscalId', { fiscalId });

    // اعمال فیلترها
    if (filters.chequeNumber) {
      this.applyFilterCondition(queryBuilder, 'cheque.cheque_number', filters.chequeNumber);
    }

    if (filters.sayyadNumber) {
      this.applyFilterCondition(queryBuilder, 'cheque.sayyad_number', filters.sayyadNumber);
    }

     if (filters.bank_account_id) {
      this.applyFilterCondition(queryBuilder, 'cheque.bank_account_id', filters.bank_account_id);
    }
    if (filters.bankName) {
      this.applyFilterCondition(queryBuilder, 'cheque.bank_name', filters.bankName);
    }

    if (filters.amount) {
      this.applyFilterCondition(queryBuilder, 'cheque.amount', filters.amount);
    }

    if (filters.issueDate) {
      this.applyJalaliDateCondition(queryBuilder, 'cheque.issue_date', filters.issueDate);
    }

    if (filters.dueDate) {
      this.applyJalaliDateCondition(queryBuilder, 'cheque.due_date', filters.dueDate);
    }

    if (filters.payerName) {
      this.applyFilterCondition(queryBuilder, 'cheque.payer_name', filters.payerName);
    }

    if (filters.receiverName) {
      this.applyFilterCondition(queryBuilder, 'cheque.receiver_name', filters.receiverName);
    }

    if (filters.status) {
      this.applyFilterCondition(queryBuilder, 'cheque.status', filters.status);
    }

    if (filters.journalEntryNumber) {
      this.applyFilterCondition(queryBuilder, 'cheque.journal_entry_number', filters.journalEntryNumber);
    }

    if (filters.paymentNumber) {
      this.applyFilterCondition(queryBuilder, 'cheque.payment_number', filters.paymentNumber);
    }

    return queryBuilder;
  }

  /**
   * اعمال شرط فیلتر روی یک فیلد خاص
   */
  private applyFilterCondition(
    queryBuilder: SelectQueryBuilder<Cheque>,
    fieldName: string,
    conditions: FilterConditionDto[],
    parameterPrefix: string = Math.random().toString(36).substring(7),
  ): void {
    for (let i = 0; i < conditions.length; i++) {
      const condition = conditions[i];
      const operation = condition.operation?.toLowerCase() || 'contains';
      const paramName = `${fieldName.replace(/\./g, '_')}_${parameterPrefix}_${i}`;

      switch (operation) {
        case 'شامل':
          queryBuilder.andWhere(`${fieldName} ILIKE :${paramName}`, {
            [paramName]: `%${condition.value}%`,
          });
          break;
      case 'برابر':
        case 'برابر با':
          queryBuilder.andWhere(`${fieldName} != :${paramName}`, {
            [paramName]: condition.value,
          });
          break;
        case 'not null':
          queryBuilder.andWhere(`${fieldName} IS NOT NULL`, {
            [paramName]: condition.value,
          });
          break;
        case 'is null':
          queryBuilder.andWhere(`${fieldName} IS NULL`, {
            [paramName]: condition.value,
          });
          break;
           
        case 'equals':
        case 'equal':
          queryBuilder.andWhere(`${fieldName} = :${paramName}`, {
            [paramName]: condition.value,
          });
          break;

       
        case 'شروع با':
          queryBuilder.andWhere(`${fieldName} ILIKE :${paramName}`, {
            [paramName]: `${condition.value}%`,
          });
          break;

        case 'انتها با':
          queryBuilder.andWhere(`${fieldName} ILIKE :${paramName}`, {
            [paramName]: `%${condition.value}`,
          });
          break;

        case  'بزرگتر از':
          queryBuilder.andWhere(`${fieldName} > :${paramName}`, {
            [paramName]: condition.value,
          });
          break;

        case 'کوچکتر از':
          queryBuilder.andWhere(`${fieldName} < :${paramName}`, {
            [paramName]: condition.value,
          });
          break;

        case 'بین':
          if (condition.value && condition.value2) {
            queryBuilder.andWhere(`${fieldName} BETWEEN :${paramName}_start AND :${paramName}_end`, {
              [`${paramName}_start`]: condition.value,
              [`${paramName}_end`]: condition.value2,
            });
          }
          break;

        case 'در':
          if (condition.value) {
            const values = condition.value.split(',');
            queryBuilder.andWhere(`${fieldName} IN (:...${paramName})`, {
              [paramName]: values,
            });
          }
          break;

        default:
          queryBuilder.andWhere(`${fieldName} ILIKE :${paramName}`, {
            [paramName]: `%${condition.value}%`,
          });
          break;
      }
    }
  }
  private applyJalaliDateCondition(
    qb: SelectQueryBuilder<Cheque>,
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