import {
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

/**
 * دسترسی به اطلاعات توزیع‌کننده جاری.
 * اگر کاربر توزیع‌کننده نباشد، ForbiddenException می‌دهد.
 *
 * استفاده:
 *   @CurrentDistributor('id')       → distributor_id (global_distributors.id)
 *   @CurrentDistributor('user_id')  → user.id (users.id)
 *   @CurrentDistributor('email')    → user.email
 *   @CurrentDistributor()           → { id, user_id, email, name }
 */
export const CurrentDistributor = createParamDecorator(
  (field: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    if (request.user?.user_type !== 'distributor') {
      throw new ForbiddenException('این endpoint مخصوص توزیع‌کننده است');
    }
    const info = {
      id: request.user.distributor_id,
      user_id: request.user.id,
      email: request.user.email,
      name: request.user.name,
      distributor_id: request.user.distributor_id,
    };
    return field ? info[field] : info;
  },
);