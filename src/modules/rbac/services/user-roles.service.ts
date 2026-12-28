import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { UserRole } from '../entities/user-role.entity';
import { UserPermission } from '../entities/user-permission.entity';
import { AssignUserRoleDto, AssignUserRolesBulkDto } from '../dto/assign-user-role.dto';
import { SetUserPermissionsDto } from '../dto/set-user-permissions.dto';

@Injectable()
export class UserRolesService {
  constructor(
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(UserPermission)
    private readonly userPermissionRepository: Repository<UserPermission>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * انتساب یک نقش به کاربر در شرکت
   */
  async assignRole(dto: AssignUserRoleDto, companyId: string, actorId: string): Promise<UserRole> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // بررسی‌های لازم
      const user = await queryRunner.manager.query(
        `SELECT id FROM users WHERE id = $1 AND is_enabled = true`,
        [dto.user_id],
      );
      if (!user.length) throw new NotFoundException('کاربر یافت نشد');

      const role = await queryRunner.manager.query(
        `SELECT id FROM roles WHERE id = $1 AND is_enabled = true`,
        [dto.role_id],
      );
      if (!role.length) throw new NotFoundException('نقش یافت نشد');

      const company = await queryRunner.manager.query(
        `SELECT id FROM companies WHERE id = $1 AND is_enabled = true`,
        [companyId],
      );
      if (!company.length) throw new NotFoundException('شرکت یافت نشد');

      // بررسی وجود انتساب
      const existing = await queryRunner.manager.findOne(UserRole, {
        where: {
          user_id: dto.user_id,
          role_id: dto.role_id,
          company_id: companyId,
        },
      });

      let saved: UserRole;
      if (existing) {
        if (existing.is_enabled) {
          throw new ConflictException('این نقش قبلاً برای کاربر در شرکت ثبت شده است');
        }
        existing.is_enabled = true;
        existing.created_by = actorId;
        existing.created_at = new Date();
        saved = await queryRunner.manager.save(existing);
      } else {
        const newUserRole = queryRunner.manager.create(UserRole, {
          user_id: dto.user_id,
          role_id: dto.role_id,
          company_id: companyId,
          created_by: actorId,
          is_enabled: true,
        });
        saved = await queryRunner.manager.save(newUserRole);
      }

      // همگام‌سازی مجوزها
      await this.syncUserPermissions(queryRunner.manager, dto.user_id, companyId, actorId);

      await queryRunner.commitTransaction();
      return saved;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * انتساب چند نقش به کاربر در شرکت
   */
  async assignRolesBulk(dto: AssignUserRolesBulkDto, companyId: string, actorId: string): Promise<UserRole[]> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const savedRoles: UserRole[] = [];
      for (const roleId of dto.role_ids) {
        const singleDto: AssignUserRoleDto = { user_id: dto.user_id, role_id: roleId };
        // استفاده از متد داخلی برای جلوگیری از تراکنش تودرتو
        const saved = await this.assignRoleInternal(queryRunner, singleDto, companyId, actorId);
        savedRoles.push(saved);
      }
      // همگام‌سازی نهایی مجوزها
      await this.syncUserPermissions(queryRunner.manager, dto.user_id, companyId, actorId);
      await queryRunner.commitTransaction();
      return savedRoles;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * تنظیم مجوزهای سفارشی برای کاربر در شرکت (جایگزینی کامل)
   */
  async setCustomPermissions(dto: SetUserPermissionsDto, companyId: string, actorId: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // حذف مجوزهای قبلی
      await queryRunner.manager.delete(UserPermission, {
        user_id: dto.user_id,
        company_id: companyId,
      });

      // درج مجوزهای جدید
      if (dto.permission_ids.length > 0) {
        const userPermissions = dto.permission_ids.map((permissionId) => ({
          user_id: dto.user_id,
          company_id: companyId,
          permission_id: permissionId,
          created_by: actorId,
        }));
        await queryRunner.manager.save(UserPermission, userPermissions);
      }
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * دریافت کد مجوزهای مؤثر کاربر در شرکت
   */
  async getEffectivePermissions(userId: string, companyId: string): Promise<string[]> {
    const rows = await this.userPermissionRepository
      .createQueryBuilder('up')
      .innerJoin('up.permission', 'p')
      .select('p.code', 'code')
      .where('up.user_id = :userId', { userId })
      .andWhere('up.company_id = :companyId', { companyId })
      .andWhere('up.is_enabled = :enabled', { enabled: true })
      .andWhere('p.is_enabled = :pEnabled', { pEnabled: true })
      .getRawMany();
    return rows.map((r) => r.code);
  }

  /**
   * دریافت نام نقش‌های کاربر در شرکت
   */
  async getUserRolesInCompany(userId: string, companyId: string): Promise<string[]> {
    const rows = await this.userRoleRepository
      .createQueryBuilder('ur')
      .innerJoin('ur.role', 'r')
      .select('r.name', 'role_name')
      .where('ur.user_id = :userId', { userId })
      .andWhere('ur.company_id = :companyId', { companyId })
      .andWhere('ur.is_enabled = :enabled', { enabled: true })
      .getRawMany();
    return rows.map((r) => r.role_name);
  }

  /**
   * دریافت انتساب‌های نقش کاربر (با فیلتر شرکت اختیاری)
   */
  async findByUser(userId: string, companyId?: string): Promise<UserRole[]> {
    const query = this.userRoleRepository
      .createQueryBuilder('ur')
      .innerJoinAndSelect('ur.role', 'role')
      .innerJoinAndSelect('ur.company', 'company')
      .where('ur.user_id = :userId', { userId })
      .andWhere('ur.is_enabled = :enabled', { enabled: true });
    if (companyId) {
      query.andWhere('ur.company_id = :companyId', { companyId });
    }
    return query.getMany();
  }

  /**
   * دریافت انتساب‌های یک شرکت
   */
  async findByCompany(companyId: string): Promise<UserRole[]> {
    return this.userRoleRepository
      .createQueryBuilder('ur')
      .innerJoinAndSelect('ur.user', 'user')
      .innerJoinAndSelect('ur.role', 'role')
      .where('ur.company_id = :companyId', { companyId })
      .andWhere('ur.is_enabled = :enabled', { enabled: true })
      .getMany();
  }

  /**
   * دریافت یک انتساب با شناسه
   */
  async findOne(id: string): Promise<UserRole> {
    const userRole = await this.userRoleRepository
      .createQueryBuilder('ur')
      .innerJoinAndSelect('ur.user', 'user')
      .innerJoinAndSelect('ur.role', 'role')
      .innerJoinAndSelect('ur.company', 'company')
      .where('ur.id = :id', { id })
      .getOne();
    if (!userRole) {
      throw new NotFoundException('انتساب نقش یافت نشد');
    }
    return userRole;
  }

  /**
   * حذف نرم انتساب و همگام‌سازی مجوزها
   */
  async remove(id: string, actorId: string): Promise<void> {
    const userRole = await this.findOne(id);
    userRole.is_enabled = false;
    await this.userRoleRepository.save(userRole);

    // همگام‌سازی مجدد مجوزها
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await this.syncUserPermissions(queryRunner.manager, userRole.user_id, userRole.company_id, actorId);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * حذف دائمی انتساب و همگام‌سازی مجوزها
   */
  async deletePermanent(id: string): Promise<void> {
    const userRole = await this.findOne(id);
    await this.userRoleRepository.delete(id);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await this.syncUserPermissions(queryRunner.manager, userRole.user_id, userRole.company_id, userRole.created_by || '');
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // ==================== متدهای خصوصی ====================

  /**
   * همگام‌سازی مجوزهای کاربر از روی نقش‌های فعال
   * @param manager EntityManager یا QueryRunner.manager
   */

private async syncUserPermissions(
  manager: EntityManager, // ✅ نوع دقیق EntityManager
  userId: string,
  companyId: string,
  actorId: string,
): Promise<void> {
  // دریافت permission_id های نقش‌های فعال کاربر
  const permissionRows = await manager.query(
    `
    SELECT DISTINCT rp.permission_id
    FROM user_roles ur
    INNER JOIN role_permissions rp ON rp.role_id = ur.role_id
    WHERE ur.user_id = $1 AND ur.company_id = $2 AND ur.is_enabled = true
    `,
    [userId, companyId],
  );
  const permissionIds = permissionRows.map((r: any) => r.permission_id);

  // ✅ حذف مجوزهای قبلی با استفاده از Repository
  await manager.getRepository(UserPermission).delete({
    user_id: userId,
    company_id: companyId,
  });

  // ✅ درج مجوزهای جدید
  if (permissionIds.length > 0) {
    const userPermissions = permissionIds.map((pid: string) => ({
      user_id: userId,
      company_id: companyId,
      permission_id: pid,
      created_by: actorId,
    }));
    await manager.getRepository(UserPermission).save(userPermissions);
  }
}

  /**
   * متد داخلی برای انتساب نقش بدون شروع تراکنش جدید
   */
  private async assignRoleInternal(
    queryRunner: any,
    dto: AssignUserRoleDto,
    companyId: string,
    actorId: string,
  ): Promise<UserRole> {
    const existing = await queryRunner.manager.findOne(UserRole, {
      where: {
        user_id: dto.user_id,
        role_id: dto.role_id,
        company_id: companyId,
      },
    });

    let saved: UserRole;
    if (existing) {
      if (existing.is_enabled) {
        throw new ConflictException('این نقش قبلاً برای کاربر در شرکت ثبت شده است');
      }
      existing.is_enabled = true;
      existing.created_by = actorId;
      existing.created_at = new Date();
      saved = await queryRunner.manager.save(existing);
    } else {
      const newUserRole = queryRunner.manager.create(UserRole, {
        user_id: dto.user_id,
        role_id: dto.role_id,
        company_id: companyId,
        created_by: actorId,
        is_enabled: true,
      });
      saved = await queryRunner.manager.save(newUserRole);
    }
    return saved;
  }
  async getDistributorRoles(
  userId: string,
  distributorId: string,
): Promise<string[]> {
  const rows = await this.dataSource.query(
    `SELECT r.name
     FROM user_roles ur
     JOIN roles r ON r.id = ur.role_id
     WHERE ur.user_id = $1
       AND ur.global_distributor_id = $2
       AND ur.is_enabled = true
       AND r.is_enabled = true`,
    [userId, distributorId],
  );
  return rows.map((r: any) => r.name);
}

async getDistributorPermissions(
  userId: string,
  distributorId: string,
): Promise<string[]> {
  const rows = await this.dataSource.query(
    `SELECT DISTINCT p.code
     FROM user_roles ur
     JOIN role_permissions rp ON rp.role_id = ur.role_id
     JOIN permissions p ON p.id = rp.permission_id
     WHERE ur.user_id = $1
       AND ur.global_distributor_id = $2
       AND ur.is_enabled = true
       AND p.is_enabled = true`,
    [userId, distributorId],
  );
  return rows.map((r: any) => r.code);
}
}