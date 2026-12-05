import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentFisical = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
     const fisicalPeriodId = request.headers['x-fiscal-period-id'];
    return fisicalPeriodId;
  },
);

export const SkipCompanyCheck = () => {
  return (target: any, key?: string, descriptor?: any) => {
    Reflect.defineMetadata('SKIP_FISICAL_CHECK', true, descriptor?.value || target);
  };
};