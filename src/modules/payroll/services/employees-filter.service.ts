// src/modules/parties/services/employee_details-filter.service.ts
import { Injectable } from '@nestjs/common';
import { QueryResult, SelectQueryBuilder } from 'typeorm';


import { EmployeeDetail } from '../entities/employee-detail.entity';
import { EmployeeQueryDto, FilterConditionDto } from '../dto/employee-filters.dto';

@Injectable()
export class EmployeesFilterService {
  
  /**
   * اعمال فیلترهای داینامیک روی QueryBuilder
   */
  applyFilters(
    queryBuilder: SelectQueryBuilder<EmployeeDetail>,
    filters: EmployeeQueryDto,
    companyId: string,
  ): SelectQueryBuilder<EmployeeDetail> {
    // فیلتر شرکت
    queryBuilder.andWhere('employee_details.company_id = :companyId', { companyId });
    queryBuilder.andWhere('employee_details.is_active = :enabled', { enabled: true });

    // اعمال فیلترها
    if (filters.full_name) {
      this.applyFilterCondition(queryBuilder, 'employee_details.full_name', filters.full_name);
       
    }

    if (filters.national_id) {
      this.applyFilterCondition(queryBuilder, 'employee_details.national_id', filters.national_id);
    }

    if (filters.job_title) {
      this.applyFilterCondition(queryBuilder, 'employee_details.job_title', filters.job_title);
    }

    if (filters.personnel_code) {
      this.applyFilterCondition(queryBuilder, 'employee_details.personnel_code', filters.personnel_code);
    }

  

    return queryBuilder;
  }

  /**
   * اعمال شرط فیلتر روی یک فیلد خاص
   */
  private applyFilterCondition(
    queryBuilder: SelectQueryBuilder<EmployeeDetail>,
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
          if(fieldName=="employee_details.full_name")
          {
            
      queryBuilder.andWhere(`(employee_details.first_name ILIKE :${paramName} or employee_details.last_name ILIKE :${paramName})`, {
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


  
}