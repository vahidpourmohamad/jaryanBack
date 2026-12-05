import { Injectable } from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';
import { JournalEntry } from '../entities/journal-entry.entity';
import { FilterConditionDto, JournalFiltersDto } from '../dto/journal-filters.dto';
import moment from 'moment-jalaali';
@Injectable()
export class JournalFilterService {
  
  /**
   * اعمال فیلترهای داینامیک روی QueryBuilder
   */
  applyFilters(
    queryBuilder: SelectQueryBuilder<JournalEntry>,
    filters: JournalFiltersDto,
    companyId: string,
    fiscalPeriodId:string,
  ): SelectQueryBuilder<JournalEntry> {
    // فیلتر شرکت
    queryBuilder.andWhere('je.company_id = :companyId', { companyId });
    queryBuilder.andWhere('je.is_enabled = :enabled', { enabled: true });
    queryBuilder.andWhere('je.fiscal_period_id = :fiscalPeriodId', { fiscalPeriodId });

    // اعمال فیلترها
    if (filters.date) {
      this.applyJalaliDateCondition(queryBuilder, 'je.date', filters.date);
    }

    if (filters.entryNumber) {
      this.applyFilterCondition(queryBuilder, 'je.entry_number', filters.entryNumber);
    }

    if (filters.description) {
      this.applyFilterCondition(queryBuilder, 'je.description', filters.description);
    }

    if (filters.amount) {
      this.applyFilterCondition(queryBuilder, 'je.amount', filters.amount);
    }

    if (filters.status) {
      this.applyFilterCondition(queryBuilder, 'je.status', filters.status);
    }

    if (filters.referenceType) {
      this.applyFilterCondition(queryBuilder, 'je.reference_type', filters.referenceType);
    }

    if (filters.sourceType) {
      this.applyFilterCondition(queryBuilder, 'je.source_type', filters.sourceType);
    }

    // // مرتب‌سازی
    // const sortBy = filters.sortBy || 'created_at';
    // const sortOrder = filters.sortOrder || 'DESC';
    // queryBuilder.orderBy(`je.${sortBy}`, sortOrder);

    // // صفحه‌بندی
    // const page = filters.page || 1;
    // const limit = filters.limit || 20;
    // queryBuilder.skip((page - 1) * limit).take(limit);

    return queryBuilder;
  }

  /**
   * اعمال شرط فیلتر روی یک فیلد خاص
   */
  private applyFilterCondition(
    queryBuilder: SelectQueryBuilder<JournalEntry>,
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
          // پیش‌فرض: contains
          queryBuilder.andWhere(`${fieldName} ILIKE :${paramName}`, {
            [paramName]: `%${condition.value}%`,
          });
          break;
      }
    }
  }
  private applyJalaliDateCondition(
    qb: SelectQueryBuilder<JournalEntry>,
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