// src/common/decorators/company.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentCompany = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.headers['x-company-id'];
  },
);

export const SkipCompanyCheck = () => {
  return (target: any, key?: string, descriptor?: any) => {
    Reflect.defineMetadata('SKIP_COMPANY_CHECK', true, descriptor?.value || target);
  };
};