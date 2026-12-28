import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from '../entities/setting.entity';
import { CreateSettingDto } from '../dto/create-setting.dto';
import { UpdateSettingDto } from '../dto/update-setting.dto';
import { User } from 'src/modules/users/user.entity';


@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting)
    private readonly settingRepo: Repository<Setting>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(
    dto: CreateSettingDto,
    companyId: string,
    userId: string, // کاربر لاگین‌شده که ثبت‌کننده است
  ): Promise<Setting> {
    // بررسی اینکه کاربر هدف در همان شرکت باشد
    const targetUser = await this.userRepo.findOne({
      where: { id: userId },
    });
    if (!targetUser) {
      throw new ForbiddenException('کاربر هدف در شرکت شما وجود ندارد');
    }

    const setting = this.settingRepo.create({
      company_id: companyId,
      user_id: userId,
      key: dto.key,
      value: dto.value,
      description: dto.description ?? null,
      created_by: userId,
      updated_by: userId,
    });

    return this.settingRepo.save(setting);
  }

  async findAllUser(
    companyId: string,
    filters?: { userId?: string; key?: string },
  ): Promise<Setting[]> {
    const where: any = { company_id: companyId };
    if (filters?.userId) where.user_id = filters.userId;
    if (filters?.key) where.key = filters.key;

    return this.settingRepo.find({
      where,
      order: { key: 'ASC' },
    });
  }
    async findAllCompany(
    companyId: string,
    filters?: {  key?: string },
  ): Promise<Setting[]> {

    const where: any = { company_id: companyId };
  
    if (filters?.key) where.key = filters.key;

    return this.settingRepo.find({
      where,
      order: { key: 'ASC' },
    });
  }


  async findOne(id: string, companyId: string): Promise<Setting> {
    const setting = await this.settingRepo.findOne({
      where: { id, company_id: companyId },
    });
    if (!setting) {
      throw new NotFoundException('تنظیم یافت نشد');
    }
    return setting;
  }

  async update(
    id: string,
    dto: UpdateSettingDto,
    companyId: string,
    userId: string,
  ): Promise<Setting> {
    const setting = await this.findOne(id, companyId);

    if (dto.value !== undefined) setting.value = dto.value;
    if (dto.description !== undefined) setting.description = dto.description;
    setting.updated_by = userId;
    // updatedAt به صورت خودکار توسط تریگر یا @UpdateDateColumn به‌روز می‌شود

    return this.settingRepo.save(setting);
  }

  async remove(id: string, companyId: string): Promise<{ message: string }> {
    const setting = await this.findOne(id, companyId);
    await this.settingRepo.remove(setting);
    return { message: 'تنظیم با موفقیت حذف شد' };
  }
}