// src/modules/discounts/entities/discount.enums.ts

export enum DiscountMode {
  MANUAL = 'manual',
  PROMO = 'promo',
  ROLLING = 'rolling',
}

export enum DiscountStrategy {
  SMART_SALES = 'smart_sales',
  SMART_MARGIN = 'smart_margin',
  SMART_STOCK = 'smart_stock',
  BALANCED = 'balanced',
  UNIFORM = 'uniform',
  MANUAL = 'manual',
}

export enum BudgetBasis {
  SALES_ROLLING = 'sales_rolling',
  FIXED = 'fixed',
}

export enum RotationAction {
  ADDED = 'added',
  REMOVED = 'removed',
}