// src/common/guards/company-context.guard.ts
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

    // بررسی SkipCompanyCheck
    const skipCompanyCheck = this.reflector.getAllAndOverride<boolean>(
      'SKIP_COMPANY_CHECK',
      [context.getHandler(), context.getClass()],
    );
    if (skipCompanyCheck) {
      const companyId = request.headers['x-company-id'];
      if (companyId) {
        request.companyId = companyId;
      }
      return true;
    }

    // دریافت companyId از هدر
    const companyId = request.headers['x-company-id'];
    if (!companyId) {
      throw new BadRequestException('X-Company-ID header is required');
    }

    // اگر کاربر وجود ندارد (مسیر عمومی) فقط companyId را ست کن
    if (!user) {
      request.companyId = companyId;
      return true;
    }

    const userId = user.sub || user.id;
    if (!userId) {
      throw new ForbiddenException('User ID not found in token');
    }

    // بارگذاری نقش‌ها و مجوزها از دیتابیس
    const roles = await this.userRolesService.getUserRolesInCompany(userId, companyId);
    if (!roles.length) {
      throw new ForbiddenException('شما به این شرکت دسترسی ندارید');
    }

    const permissions = await this.userRolesService.getEffectivePermissions(userId, companyId);

    // ست کردن اطلاعات در request
    request.companyId = companyId;
    request.roles = roles;
    request.permissions = permissions;
    request.isSuperAdmin = roles.includes('SUPER_ADMIN');

    return true;
  }
}