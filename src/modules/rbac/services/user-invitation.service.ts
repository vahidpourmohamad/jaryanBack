// src/modules/rbac/services/user-invitation.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { UserRolesService } from './user-roles.service';
import { InviteUserDto } from '../dto/invite-user.dto';
import * as crypto from 'crypto';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class UserInvitationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly usersService: UsersService,
    private readonly userRolesService: UserRolesService,
  ) {}

  /**
   * دعوت کاربر جدید به شرکت
   * @param inviteDto اطلاعات دعوت
   * @param companyId شناسه شرکت
   * @param actorId شناسه کاربر دعوت‌کننده (ادمین)
   */
  async inviteUser(
    inviteDto: InviteUserDto,
    companyId: string,
    actorId: string,
  ): Promise<{ message: string; userId: string; invited: boolean }> {
    // بررسی وجود شرکت
    const company = await this.dataSource.query(
      `SELECT id FROM companies WHERE id = $1 AND is_enabled = true`,
      [companyId],
    );
    if (!company.length) {
      throw new NotFoundException('شرکت یافت نشد');
    }

    // بررسی وجود کاربر با این ایمیل
    let user = await this.usersService.findByEmail(inviteDto.email);

    if (!user) {
    throw new NotFoundException('کابر یافت نشد');
    }

    // بررسی عدم وجود نقش تکراری در شرکت
    const existingRoles = await this.userRolesService.getUserRolesInCompany(
      user.id,
      companyId,
    );

    if (existingRoles.length > 0) {
      throw new ConflictException('این کاربر قبلاً در شرکت عضو است');
    }

    // انتساب نقش‌ها به کاربر در شرکت
    const assignRoles = inviteDto.role_ids.map((roleId) => ({
      user_id: user.id,
      role_id: roleId,
    }));

    for (const role of assignRoles) {
      await this.userRolesService.assignRole(role, companyId, actorId);
    }

    // اینجا می‌توانید ایمیل دعوت ارسال کنید (با استفاده از Nodemailer یا سرویس ایمیل)

    return {
      message: 'کاربر با موفقیت به شرکت دعوت شد',
      userId: user.id,
      invited: true,
    };
  }

  /**
   * دریافت لیست کاربران دعوت‌شده به شرکت
   */
  async getCompanyUsers(companyId: string): Promise<any[]> {
    const users = await this.dataSource.query(
      `
      SELECT DISTINCT 
        u.id,
        u.name,
        u.email,
        u.phone,
        u.is_enabled,
        u.created_at
      FROM users u
      INNER JOIN user_roles ur ON ur.user_id = u.id
      WHERE ur.company_id = $1
        AND ur.is_enabled = true
      ORDER BY u.created_at DESC
      `,
      [companyId],
    );
    return users;
  }

  /**
   * حذف کاربر از شرکت (غیرفعال‌سازی)
   */
  async removeUserFromCompany(
    userId: string,
    companyId: string,
    actorId: string,
  ): Promise<void> {
    // غیرفعال‌سازی همه نقش‌های کاربر در شرکت
    await this.dataSource.query(
      `
      UPDATE user_roles
      SET is_enabled = false
      WHERE user_id = $1 AND company_id = $2
      `,
      [userId, companyId],
    );

    // حذف مجوزهای کاربر در شرکت
    await this.dataSource.query(
      `
      DELETE FROM user_permissions
      WHERE user_id = $1 AND company_id = $2
      `,
      [userId, companyId],
    );
  }
}