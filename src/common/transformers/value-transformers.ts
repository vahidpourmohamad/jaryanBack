import { ValueTransformer } from 'typeorm';

/**
 * Transformer برای تبدیل bigint دیتابیس به number در TypeScript
 */
export const bigintTransformer: ValueTransformer = {
  to: (value: number): number => value,
  from: (value: string): number => parseInt(value, 10)
};

/**
 * Transformer برای تبدیل decimal به number
 */
export const decimalTransformer: ValueTransformer = {
  to: (value: number): number => value,
  from: (value: string): number => parseFloat(value)
};

/**
 * Transformer برای تبدیل boolean عددی (0/1) به boolean
 */
export const booleanTransformer: ValueTransformer = {
  to: (value: boolean): number => value ? 1 : 0,
  from: (value: number): boolean => value === 1
};

/**
 * Transformer برای JSON fields
 */
export const jsonTransformer: ValueTransformer = {
  to: (value: any): string => JSON.stringify(value),
  from: (value: string): any => JSON.parse(value)
};