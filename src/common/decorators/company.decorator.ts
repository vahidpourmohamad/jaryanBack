import {
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

/**
 * companyId را از request.companyId برمی‌گرداند (که توسط CompanyContextGuard ست شده).
 * اگر کاربر توزیع‌کننده باشد، ForbiddenException می‌دهد.
 */
export const CurrentCompany = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    if (request.user?.user_type === 'distributor') {
      throw new ForbiddenException(
        'کاربر توزیع‌کننده به این endpoint دسترسی ندارد',
      );
    }
    return request.companyId || request.headers['x-company-id'];
  },
);

export const SkipCompanyCheck = () => {
  return (target: any, key?: string, descriptor?: any) => {
    Reflect.defineMetadata(
      'SKIP_COMPANY_CHECK',
      true,
      descriptor?.value || target,
    );
  };
};