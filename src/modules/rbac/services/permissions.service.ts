import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from '../entities/permission.entity';
import { CreatePermissionDto } from '../dto/create-permission.dto';
import { UpdatePermissionDto } from '../dto/update-permission.dto';
import { PermissionQueryDto } from '../dto/permission-query.dto';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(createDto: CreatePermissionDto, userId: string): Promise<Permission> {
    const existing = await this.permissionRepository.findOne({ where: { code: createDto.code } });
    if (existing) {
      throw new ConflictException('کد مجوز تکراری است');
    }
    const permission = this.permissionRepository.create({
      ...createDto,
      created_by: userId,
    });
    return this.permissionRepository.save(permission);
  }

  async findAll(query: PermissionQueryDto): Promise<[Permission[], number]> {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const where: any = {};
    if (query.code) {
      where.code = query.code;
    }
    if (query.resource) {
      where.resource = query.resource;
    }
    if (query.action) {
      where.action = query.action;
    }
    if (query.is_enabled !== undefined) {
      where.is_enabled = query.is_enabled;
    }
    return this.permissionRepository.findAndCount({
      where,
      order: { created_by: 'DESC' },
      skip: (page - 1) *limit,
      take: limit,
    });
  }

  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionRepository.findOne({ where: { id } });
    if (!permission) {
      throw new NotFoundException('مجوز یافت نشد');
    }
    return permission;
  }

  async update(id: string, updateDto: UpdatePermissionDto, userId: string): Promise<Permission> {
    const permission = await this.findOne(id);
    if (updateDto.code && updateDto.code !== permission.code) {
      const existing = await this.permissionRepository.findOne({ where: { code: updateDto.code } });
      if (existing && existing.id !== id) {
        throw new ConflictException('کد مجوز تکراری است');
      }
    }
    Object.assign(permission, updateDto, { updated_by: userId });
    return this.permissionRepository.save(permission);
  }

  async remove(id: string, userId: string): Promise<void> {
    const permission = await this.findOne(id);
    permission.is_enabled = false;
    permission.updated_by = userId;
    await this.permissionRepository.save(permission);
  }
}