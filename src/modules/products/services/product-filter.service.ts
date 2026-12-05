import { Injectable } from '@nestjs/common';
import { Brackets, SelectQueryBuilder } from 'typeorm';
import { Product } from '../entities/product.entity';
import { FilterConditionDto, ProductFiltersDto } from '../dto/product-filters.dto';
import { filter } from 'rxjs';

@Injectable()
export class ProductFilterService {
  applyFilters(
    queryBuilder: SelectQueryBuilder<Product>,
    filters: ProductFiltersDto,
    companyId: string,
  ): SelectQueryBuilder<Product> {

    queryBuilder.andWhere('product.company_id = :companyId', { companyId });
    queryBuilder.andWhere('product.is_enabled = :enabled', { enabled: true });

    if (filters.name) {
      this.applyFilterCondition(queryBuilder, 'product.name', filters.name);
    }
    if (filters.sku) {
      this.applyFilterCondition(queryBuilder, 'product.sku', filters.sku);
    }
    if (filters.barcode) {
      this.applyFilterCondition(queryBuilder, 'product.barcode', filters.barcode);
    }
    if (filters.category_name) {
      this.applyFilterCondition(queryBuilder, 'category.name', filters.category_name);
    }
    if (filters.sale_price) {
      this.applyFilterCondition(queryBuilder, 'product.sale_price', filters.sale_price);
    }
    if (filters.stock_quantity) {
      this.applyFilterCondition(queryBuilder, 'product.stock_quantity', filters.stock_quantity);
    }
    if (filters.is_active) {
      this.applyFilterCondition(queryBuilder, 'product.is_active', filters.is_active);
    }
    if (filters.is_service) {
      this.applyFilterCondition(queryBuilder, 'product.is_service', filters.is_service);
    }

    return queryBuilder;
  }

  private applyFilterCondition(
    queryBuilder: SelectQueryBuilder<Product>,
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
          case 'containsor':
          queryBuilder.andWhere(new Brackets((qb) => {
      qb.where(`product.name ILIKE :${paramName}`, {  [paramName]: `%${condition.value}%` })
        .orWhere(`product.sku ILIKE :${paramName}`, {  [paramName]: `%${condition.value}%` })
        .orWhere(`product.barcode ILIKE :${paramName}`, {  [paramName]: `%${condition.value}%` });
    }));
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
            queryBuilder.andWhere(
              `${fieldName} BETWEEN :${paramName}_start AND :${paramName}_end`,
              {
                [`${paramName}_start`]: condition.value,
                [`${paramName}_end`]: condition.value2,
              },
            );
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