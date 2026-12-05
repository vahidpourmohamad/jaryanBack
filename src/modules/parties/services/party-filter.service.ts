// src/modules/parties/services/party-filter.service.ts
import { Injectable } from '@nestjs/common';
import { QueryResult, SelectQueryBuilder } from 'typeorm';
import { Party } from '../entities/party.entity';
import { FilterConditionDto, PartyFiltersDto } from '../dto/party-filters.dto';

@Injectable()
export class PartyFilterService {
  
  /**
   * اعمال فیلترهای داینامیک روی QueryBuilder
   */
  applyFilters(
    queryBuilder: SelectQueryBuilder<Party>,
    filters: PartyFiltersDto,
    companyId: string,
  ): SelectQueryBuilder<Party> {
    // فیلتر شرکت
    queryBuilder.andWhere('party.company_id = :companyId', { companyId });
    queryBuilder.andWhere('party.is_enabled = :enabled', { enabled: true });

    // اعمال فیلترها
    if (filters.name) {
      this.applyFilterCondition(queryBuilder, 'party.first_name', filters.name);
       
    }

    if (filters.national_id) {
      this.applyFilterCondition(queryBuilder, 'party.national_id', filters.national_id);
    }

    if (filters.phone) {
      this.applyFilterCondition(queryBuilder, 'party.phone', filters.phone);
    }

    if (filters.mobile) {
      this.applyFilterCondition(queryBuilder, 'party.mobile', filters.mobile);
    }

    if (filters.email) {
      this.applyFilterCondition(queryBuilder, 'party.email', filters.email);
    }

    if (filters.type) {
      this.applyFilterCondition(queryBuilder, 'party.type', filters.type);
    }

    if (filters.is_enabled) {
      this.applyFilterCondition(queryBuilder, 'party.is_enabled', filters.is_enabled);
    }

    if (filters.tafzil_code) {
      this.applyFilterCondition(queryBuilder, 'party.tafzil_code', filters.tafzil_code);
    }

    // فیلتر موجودی (با استفاده از subquery)
    if (filters.balance) {
      this.applyBalanceFilter(queryBuilder, filters.balance);
    }

    return queryBuilder;
  }

  /**
   * اعمال شرط فیلتر روی یک فیلد خاص
   */
  private applyFilterCondition(
    queryBuilder: SelectQueryBuilder<Party>,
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
          if(fieldName=="party.first_name")
          {
            
      queryBuilder.andWhere(`(party.first_name ILIKE :${paramName} or party.last_name ILIKE :${paramName} or company_name ILIKE :${paramName})`, {
              [paramName]: `%${condition.value}%`,
            });
 
          }
          else
          {

            queryBuilder.andWhere(`${fieldName} ILIKE :${paramName}`, {
              [paramName]: `%${condition.value}%`,
            });
          }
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

  /**
   * اعمال فیلتر موجودی (محاسبه شده از فاکتورها و پرداخت‌ها)
   */
  private applyBalanceFilter(
    queryBuilder: SelectQueryBuilder<Party>,
    conditions: FilterConditionDto[],
  ): void {
    // Subquery برای محاسبه موجودی هر شخص
    const balanceSubQuery = queryBuilder.subQuery()
      .select('COALESCE(SUM(si.total_amount - si.paid_amount), 0)')
      .from('sales_invoices', 'si')
      .where('si.customer_id = party.id')
      .andWhere('si.status IN (:...statuses)', { statuses: ['issued', 'partial'] })
      .getQuery();

    for (let i = 0; i < conditions.length; i++) {
      const condition = conditions[i];
      const operation = condition.operation?.toLowerCase() || 'greater than';
      const paramName = `balance_${i}`;

      switch (operation) {
        case 'greater than':
          queryBuilder.andWhere(`(${balanceSubQuery}) > :${paramName}`, {
            [paramName]: parseFloat(condition.value || '0'),
          });
          break;

        case 'less than':
          queryBuilder.andWhere(`(${balanceSubQuery}) < :${paramName}`, {
            [paramName]: parseFloat(condition.value || '0'),
          });
          break;

        case 'equals':
          queryBuilder.andWhere(`(${balanceSubQuery}) = :${paramName}`, {
            [paramName]: parseFloat(condition.value || '0'),
          });
          break;
      }
    }
  }
}