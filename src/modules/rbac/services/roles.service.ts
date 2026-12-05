import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../entities/role.entity';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { RoleFiltersDto } from '../dto/role-filters.dto';
import { AssignPermissionsDto, AssignPermissionDto } from '../dto/assign-permission.dto';
import { Permission } from '../entities/permission.entity';
import { RolePermission } from '../entities/role-permission.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async create(createDto: CreateRoleDto, userId: string): Promise<Role> {
    const existing = await this.roleRepository.findOne({ where: { name: createDto.name } });
    if (existing) {
      throw new ConflictException('نام نقش تکراری است');
    }
    const role = this.roleRepository.create({
      ...createDto,
      created_by: userId,
    });
    return this.roleRepository.save(role);
  }

  async findAll(filters: RoleFiltersDto): Promise<[Role[], number]> {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const where: any = {};
    if (filters.name) {
      where.name = filters.name;
    }
    if (filters.is_enabled !== undefined) {
      where.is_enabled = filters.is_enabled;
    }
    return this.roleRepository.findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundException('نقش یافت نشد');
    }
    return role;
  }

  async update(id: string, updateDto: UpdateRoleDto, userId: string): Promise<Role> {
    const role = await this.findOne(id);
    Object.assign(role, updateDto, { updated_by: userId });
    return this.roleRepository.save(role);
  }

  async remove(id: string, userId: string): Promise<void> {
    const role = await this.findOne(id);
    role.is_enabled = false;
    role.updated_by = userId;
    await this.roleRepository.save(role);
  }

  // ----- مجوزهای نقش -----

  async getRolePermissions(roleId: string): Promise<Permission[]> {
    const rolePermissions = await this.rolePermissionRepository.find({
      where: { role_id: roleId },
      relations: ['permission'],
    });
    return rolePermissions.map(rp => rp.permission);
  }

  async assignPermissions(roleId: string, dto: AssignPermissionsDto, userId: string): Promise<void> {
    const role = await this.findOne(roleId);
    // حذف مجوزهای قبلی و جایگزینی
    await this.rolePermissionRepository.delete({ role_id: roleId });
    for (const permissionId of dto.permission_ids) {
      const permission = await this.permissionRepository.findOne({ where: { id: permissionId } });
      if (!permission) {
        throw new NotFoundException(`مجوز با شناسه ${permissionId} یافت نشد`);
      }
      await this.rolePermissionRepository.save({
        role_id: roleId,
        permission_id: permissionId,
        created_by: userId,
      });
    }
  }

  async assignSinglePermission(roleId: string, permissionId: string, userId: string): Promise<void> {
    const role = await this.findOne(roleId);
    const permission = await this.permissionRepository.findOne({ where: { id: permissionId } });
    if (!permission) {
      throw new NotFoundException('مجوز یافت نشد');
    }
    const existing = await this.rolePermissionRepository.findOne({
      where: { role_id: roleId, permission_id: permissionId },
    });
    if (existing) {
      throw new ConflictException('این مجوز قبلاً به نقش اختصاص داده شده است');
    }
    await this.rolePermissionRepository.save({
      role_id: roleId,
      permission_id: permissionId,
      created_by: userId,
    });
  }

  async removePermission(roleId: string, permissionId: string): Promise<void> {
    await this.rolePermissionRepository.delete({
      role_id: roleId,
      permission_id: permissionId,
    });
  }
}