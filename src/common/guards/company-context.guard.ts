import {
  Injectable,
  CanActivate,
  ExecutionContext,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRolesService } from '../../modules/rbac/services/user-roles.service';

@Injectable()
export class CompanyContextGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly userRolesService: UserRolesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // ── 1) SkipCompanyCheck
    const skipCompanyCheck = this.reflector.getAllAndOverride<boolean>(
      'SKIP_COMPANY_CHECK',
      [context.getHandler(), context.getClass()],
    );
    if (skipCompanyCheck) {
      const companyId = request.headers['x-company-id'];
      if (companyId) request.companyId = companyId;
      return true;
    }

    // ── 2) Public route (no user)
    if (!user) {
      const companyId = request.headers['x-company-id'];
      if (companyId) request.companyId = companyId;
      return true;
    }

    // ── 3) Distributor branch
    if (user.user_type === 'distributor') {
      if (!user.distributor_id) {
        throw new ForbiddenException('توزیع‌کننده شناسایی نشد');
      }
      // if (request.headers['x-company-id']) {
      //   throw new ForbiddenException(
      //     'کاربر توزیع‌کننده به هدر شرکت دسترسی ندارد',
      //   );
      // }

      const roles = await this.userRolesService.getDistributorRoles(
        user.id,
        user.distributor_id,
      );
      // if (!roles.length) {
      //   throw new ForbiddenException('نقشی برای این توزیع‌کننده تعریف نشده است');
      // }

      const permissions = await this.userRolesService.getDistributorPermissions(
        user.id,
        user.distributor_id,
      );

      request.tenant        = { type: 'distributor', id: user.distributor_id };
      request.distributorId = user.distributor_id;
      request.roles         = roles;
      request.permissions   = permissions;
      request.isSuperAdmin  = false;
      request.isDistributor = true;

      return true;
    }

    // ── 4) Company branch
    const companyId = request.headers['x-company-id'];
    if (!companyId) {
      throw new BadRequestException('X-Company-ID header is required');
    }

    const userId = user.sub || user.id;
    if (!userId) {
      throw new ForbiddenException('User ID not found in token');
    }

    const roles = await this.userRolesService.getUserRolesInCompany(
      userId,
      companyId,
    );
    // if (!roles.length) {
    //   throw new ForbiddenException('شما به این شرکت دسترسی ندارید');
    // }

    const permissions = await this.userRolesService.getEffectivePermissions(
      userId,
      companyId,
    );

    request.companyId     = companyId;
    request.roles         = roles;
    request.permissions   = permissions;
    request.isSuperAdmin  = roles.includes('SUPER_ADMIN');
    request.isDistributor = false;
    request.tenant        = { type: 'company', id: companyId };

    return true;
  }
}