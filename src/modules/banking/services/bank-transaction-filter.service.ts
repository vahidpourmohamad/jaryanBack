// src/modules/bank-transactions/services/bank-transaction-filter.service.ts
import { Injectable } from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';
import { BankTransaction } from '../entities/bank-transaction.entity';
import { BankTransactionFiltersDto, FilterConditionDto } from '../dto/bank-transaction-filters.dto';
import moment from 'moment-jalaali';

@Injectable()
export class BankTransactionFilterService {
  applyFilters(
    qb: SelectQueryBuilder<BankTransaction>,
    filters: BankTransactionFiltersDto,
    companyId: string,
    fiscalId:string
  ): SelectQueryBuilder<BankTransaction> {
    qb.andWhere('bankTransaction.company_id = :companyId', { companyId });
    qb.where('bankTransaction.is_enabled = :enabled', { enabled: true });
        qb.andWhere('bankTransaction.fiscal_period_id = :fiscalId', { fiscalId });

    if (filters.date) this.applyJalaliDateCondition(qb, 'bankTransaction.date', filters.date);
    if (filters.type) this.applyCondition(qb, 'bankTransaction.type', filters.type);
    if (filters.amount) this.applyCondition(qb, 'bankTransaction.amount', filters.amount);
    if (filters.description) this.applyCondition(qb, 'bankTransaction.description', filters.description);
    if (filters.bank_account_id) this.applyCondition(qb, 'bankTransaction.bank_account_id', filters.bank_account_id);
    if (filters.reference_type) this.applyCondition(qb, 'bankTransaction.reference_type', filters.reference_type);
    if (filters.journal_entry_number) this.applyCondition(qb, 'bankTransaction.journal_entry_number', filters.journal_entry_number);

    return qb;
  }

 private applyCondition(
     queryBuilder: SelectQueryBuilder<BankTransaction>,
     fieldName: string,
     conditions: FilterConditionDto[],
     parameterPrefix: string = Math.random().toString(36).substring(7),
   ): void {
     for (let i = 0; i < conditions.length; i++) {
       const condition = conditions[i];
       const operation = condition.operation?.toLowerCase() || 'contains';
       const paramName = `${fieldName.replace(/\./g, '_')}_${parameterPrefix}_${i}`;
 
       switch (operation) {
         case 'contains':
           queryBuilder.andWhere(`${fieldName} ILIKE :${paramName}`, {
             [paramName]: `%${condition.value}%`,
           });
           break;
 
         case 'equals':
         case 'equal':
           queryBuilder.andWhere(`${fieldName} = :${paramName}`, {
             [paramName]: condition.value,
           });
           break;
 
         case 'starts with':
           queryBuilder.andWhere(`${fieldName} ILIKE :${paramName}`, {
             [paramName]: `${condition.value}%`,
           });
           break;
 
         case 'ends with':
           queryBuilder.andWhere(`${fieldName} ILIKE :${paramName}`, {
             [paramName]: `%${condition.value}`,
           });
           break;
 
         case 'greater than':
           queryBuilder.andWhere(`${fieldName} > :${paramName}`, {
             [paramName]: condition.value,
           });
           break;
 
         case 'less than':
           queryBuilder.andWhere(`${fieldName} < :${paramName}`, {
             [paramName]: condition.value,
           });
           break;
 
         case 'between':
           if (condition.value && condition.value2) {
             queryBuilder.andWhere(`${fieldName} BETWEEN :${paramName}_start AND :${paramName}_end`, {
               [`${paramName}_start`]: condition.value,
               [`${paramName}_end`]: condition.value2,
             });
           }
           break;
 
         case 'in':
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
     qb: SelectQueryBuilder<BankTransaction>,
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