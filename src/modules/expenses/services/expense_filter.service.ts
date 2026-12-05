// src/modules/expenses/services/expense-filter.service.ts
import { Injectable } from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';
import { Expense } from '../entities/expense.entity';
import { ExpenseFiltersDto, FilterConditionDto } from '../dto/expense-filters.dto';
import moment from 'moment-jalaali';
@Injectable()
export class expenseFilterService {
  
  /**
   * اعمال فیلترهای داینامیک روی QueryBuilder
   */
  applyFilters(
    queryBuilder: SelectQueryBuilder<Expense>,
    filters: ExpenseFiltersDto,
    companyId: string,
       fiscalId:string
  ): SelectQueryBuilder<Expense> {
    // فیلتر شرکت
    queryBuilder.andWhere('expense.company_id = :companyId', { companyId });
    queryBuilder.andWhere('expense.is_enabled = :enabled', { enabled: true });
        queryBuilder.andWhere('expense.fiscal_period_id = :fiscalId', { fiscalId});

    // اعمال فیلترها
    if (filters.expense_number) {
      this.applyFilterCondition(queryBuilder, 'expense.expense_number', filters.expense_number);
    }

    if (filters.journal_entry_number) {
      this.applyFilterCondition(queryBuilder, 'expense.journal_entry_number', filters.journal_entry_number);
    }

 

    if (filters.amount) {
      this.applyFilterCondition(queryBuilder, 'expense.amount', filters.amount);
    }

    if (filters.expens_date) {
      this.applyJalaliDateCondition(queryBuilder, 'expense.expense_date', filters.expens_date);
    }

    if (filters.expense_type) {
      this.applyFilterCondition(queryBuilder, 'expense.expense_type', filters.expense_type);
    }


    if (filters.description) {
      this.applyFilterCondition(queryBuilder, 'expense.description', filters.description);
    }
   


    return queryBuilder;
  }

  /**
   * اعمال شرط فیلتر روی یک فیلد خاص
   */
  private applyFilterCondition(
    queryBuilder: SelectQueryBuilder<Expense>,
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
    qb: SelectQueryBuilder<Expense>,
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