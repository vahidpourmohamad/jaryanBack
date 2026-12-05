// src/modules/payments/services/payment-filter.service.ts
import { Injectable } from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { FilterConditionDto, PaymentFiltersDto } from '../dto/payment-filters.dto';
import moment from 'moment-jalaali';
@Injectable()
export class PaymentFilterService {
  
  /**
   * اعمال فیلترهای داینامیک روی QueryBuilder
   */
  applyFilters(
    queryBuilder: SelectQueryBuilder<Payment>,
    filters: PaymentFiltersDto,
    companyId: string,
    fiscalId:string
  ): SelectQueryBuilder<Payment> {
    // فیلتر شرکت
    queryBuilder.andWhere('payment.company_id = :companyId', { companyId });
    queryBuilder.andWhere('payment.is_enabled = :enabled', { enabled: true });
    queryBuilder.andWhere('payment.fiscal_period_id = :fiscalId', { fiscalId });
    

    // اعمال فیلترها
    if (filters.payment_no) {
      this.applyFilterCondition(queryBuilder, 'payment.payment_no', filters.payment_no);
    }

    if (filters.journal_entry_number) {
      this.applyFilterCondition(queryBuilder, 'payment.journal_entry_number', filters.journal_entry_number);
    }

    if (filters.party_name) {
      this.applyFilterCondition(queryBuilder, 'party.name', filters.party_name);
    }

    if (filters.amount) {
      this.applyFilterCondition(queryBuilder, 'payment.amount', filters.amount);
    }

    if (filters.date) {
      this.applyJalaliDateCondition(queryBuilder, 'payment.date', filters.date);
    }

    if (filters.type) {
      this.applyFilterCondition(queryBuilder, 'payment.type', filters.type);
    }

    if (filters.status) {
      this.applyFilterCondition(queryBuilder, 'payment.status', filters.status);
    }

    if (filters.description) {
      this.applyFilterCondition(queryBuilder, 'payment.description', filters.description);
    }
   


    return queryBuilder;
  }

  /**
   * اعمال شرط فیلتر روی یک فیلد خاص
   */
  private applyFilterCondition(
    queryBuilder: SelectQueryBuilder<Payment>,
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
    qb: SelectQueryBuilder<Payment>,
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