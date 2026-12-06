// src/modules/global-catalog/services/global-distributors.service.ts

import {
  Injectable, NotFoundException, ConflictException,
  BadRequestException, Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager, SelectQueryBuilder } from 'typeorm';

import { GlobalDistributor } from '../entities/global-distributor.entity';
import { GlobalDistributorProduct } from '../entities/global-distributor-product.entity';
import { CreateGlobalDistributorDto } from '../dto/create-global-distributor.dto';
import { UpdateGlobalDistributorDto } from '../dto/update-global-distributor.dto';
import { GlobalDistributorFiltersDto } from '../dto/global-distributor-filters.dto';

/**
 * سرویس مدیریت توزیع‌کنندگان گلوبال.
 *
 * قابلیت‌ها:
 *  - CRUD کامل با بررسی یکتایی کد
 *  - جستجو + فیلتر پیشرفته + صفحه‌بندی
 *  - soft delete + restore + bulk operations
 *  - تأیید (verify) توزیع‌کننده
 *  - آمار تعداد محصولات (فعال/کل)
 *  - جلوگیری از حذف فیزیکی در صورت وجود محصول متصل
 */
@Injectable()
export class GlobalDistributorsService {
  private readonly logger = new Logger(GlobalDistributorsService.name);

  constructor(
    @InjectRepository(GlobalDistributor)
    private readonly distributorRepo: Repository<GlobalDistributor>,
    @InjectRepository(GlobalDistributorProduct)
    private readonly linkRepo: Repository<GlobalDistributorProduct>,
    private readonly dataSource: DataSource,
  ) {}

  // ===========================================================================
  // HELPER
  // ===========================================================================
  /**
   * ست کردن شناسه کاربر در session تراکنش.
   * پارامتر سوم `true` = transaction-local (پس از commit پاک می‌شود).
   */
  private async setUserContext(manager: EntityManager, userId?: string) {
    if (userId) {
      await manager.query(
        `SELECT set_config('app.current_user_id', $1, true)`,
        [userId],
      );
    }
  }

  // ===========================================================================
  // CREATE
  // ===========================================================================
  /**
   * ایجاد توزیع‌کننده جدید.
   *
   * @throws ConflictException اگر کد یا شناسه ملی تکراری باشد.
   */
  async create(
    dto: CreateGlobalDistributorDto,
    userId: string,
  ): Promise<GlobalDistributor> {
    const normalizedCode = dto.code.trim().toUpperCase();

    // بررسی یکتایی کد
    const existingCode = await this.distributorRepo.findOne({
      where: { code: normalizedCode },
    });
    if (existingCode) {
      throw new ConflictException(
        `توزیع‌کننده‌ای با کد «${normalizedCode}» قبلاً ثبت شده است`,
      );
    }

    // بررسی یکتایی شناسه ملی (اگر داده شده)
    if (dto.national_id) {
      const dupNational = await this.distributorRepo.findOne({
        where: { national_id: dto.national_id.trim() },
      });
      if (dupNational) {
        throw new ConflictException(
          `توزیع‌کننده‌ای با شناسه ملی «${dto.national_id}» قبلاً ثبت شده است`,
        );
      }
    }

    return this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);

      const entity = manager.create(GlobalDistributor, {
        code: normalizedCode,
        national_id: dto.national_id?.trim() ?? null,
        economic_code: dto.economic_code?.trim() ?? null,
        registration_number: dto.registration_number?.trim() ?? null,
        name: dto.name.trim(),
        name_en: dto.name_en?.trim() ?? null,
        brand_name: dto.brand_name?.trim() ?? null,
        phone: dto.phone?.trim() ?? null,
        mobile: dto.mobile?.trim() ?? null,
        email: dto.email?.trim() ?? null,
        website: dto.website?.trim() ?? null,
        fax: dto.fax?.trim() ?? null,
        country_code: (dto.country_code ?? 'IR').toUpperCase(),
        province: dto.province ?? null,
        city: dto.city ?? null,
        address: dto.address ?? null,
        postal_code: dto.postal_code ?? null,
        contact_person_name: dto.contact_person_name ?? null,
        contact_person_phone: dto.contact_person_phone ?? null,
        contact_person_role: dto.contact_person_role ?? null,
        logo_url: dto.logo_url ?? null,
        is_verified: dto.is_verified ?? false,
        is_enabled: dto.is_enabled ?? true,
        attributes: dto.attributes ?? {},
        notes: dto.notes ?? null,
        created_by: userId,
      } as GlobalDistributor);

      const saved = await manager.save(GlobalDistributor, entity);
      this.logger.log(
        `Distributor created: id=${saved.id}, code=${saved.code}, by=${userId}`,
      );
      return saved;
    });
  }

  // ===========================================================================
  // UPDATE
  // ===========================================================================
  /**
   * ویرایش توزیع‌کننده.
   */
  async update(
    id: string,
    dto: UpdateGlobalDistributorDto,
    userId: string,
  ): Promise<GlobalDistributor> {
    await this.findOne(id);

    // بررسی یکتایی کد در صورت تغییر
    let normalizedCode: string | undefined;
    if (dto.code !== undefined) {
      normalizedCode = dto.code.trim().toUpperCase();
      const dup = await this.distributorRepo.findOne({
        where: { code: normalizedCode },
      });
      if (dup && dup.id !== id) {
        throw new ConflictException(
          `توزیع‌کننده‌ای با کد «${normalizedCode}» قبلاً ثبت شده است`,
        );
      }
    }

    // بررسی یکتایی شناسه ملی
    if (dto.national_id) {
      const dupNational = await this.distributorRepo.findOne({
        where: { national_id: dto.national_id.trim() },
      });
      if (dupNational && dupNational.id !== id) {
        throw new ConflictException(
          `توزیع‌کننده‌ای با شناسه ملی «${dto.national_id}» قبلاً ثبت شده است`,
        );
      }
    }

    return this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);

      const patch: Partial<GlobalDistributor> = { updated_by: userId };

      if (normalizedCode !== undefined) patch.code = normalizedCode;
      if (dto.national_id !== undefined) patch.national_id = dto.national_id?.trim() ?? null;
      if (dto.economic_code !== undefined) patch.economic_code = dto.economic_code?.trim() ?? null;
      if (dto.registration_number !== undefined) {
        patch.registration_number = dto.registration_number?.trim() ?? null;
      }
      if (dto.name !== undefined) patch.name = dto.name.trim();
      if (dto.name_en !== undefined) patch.name_en = dto.name_en?.trim() ?? null;
      if (dto.brand_name !== undefined) patch.brand_name = dto.brand_name?.trim() ?? null;
      if (dto.phone !== undefined) patch.phone = dto.phone?.trim() ?? null;
      if (dto.mobile !== undefined) patch.mobile = dto.mobile?.trim() ?? null;
      if (dto.email !== undefined) patch.email = dto.email?.trim() ?? null;
      if (dto.website !== undefined) patch.website = dto.website?.trim() ?? null;
      if (dto.fax !== undefined) patch.fax = dto.fax?.trim() ?? null;
      if (dto.country_code !== undefined) patch.country_code = dto.country_code.toUpperCase();
      if (dto.province !== undefined) patch.province = dto.province ?? null;
      if (dto.city !== undefined) patch.city = dto.city ?? null;
      if (dto.address !== undefined) patch.address = dto.address ?? null;
      if (dto.postal_code !== undefined) patch.postal_code = dto.postal_code ?? null;
      if (dto.contact_person_name !== undefined) {
        patch.contact_person_name = dto.contact_person_name ?? null;
      }
      if (dto.contact_person_phone !== undefined) {
        patch.contact_person_phone = dto.contact_person_phone ?? null;
      }
      if (dto.contact_person_role !== undefined) {
        patch.contact_person_role = dto.contact_person_role ?? null;
      }
      if (dto.logo_url !== undefined) patch.logo_url = dto.logo_url ?? null;
      if (dto.is_verified !== undefined) patch.is_verified = dto.is_verified;
      if (dto.is_enabled !== undefined) patch.is_enabled = dto.is_enabled;
      if (dto.attributes !== undefined) patch.attributes = dto.attributes ?? {};
      if (dto.notes !== undefined) patch.notes = dto.notes ?? null;

      await manager.update(GlobalDistributor, id, patch);
      this.logger.log(`Distributor updated: id=${id}, by=${userId}`);
      return manager.findOneOrFail(GlobalDistributor, { where: { id } });
    });
  }

  // ===========================================================================
  // FIND ONE / BY CODE
  // ===========================================================================
  async findOne(id: string): Promise<GlobalDistributor> {
    const d = await this.distributorRepo.findOne({ where: { id } });
    if (!d) throw new NotFoundException('توزیع‌کننده یافت نشد');
    return d;
  }

  async findByCode(code: string): Promise<GlobalDistributor | null> {
    return this.distributorRepo.findOne({
      where: { code: code.trim().toUpperCase() },
    });
  }

  // ===========================================================================
  // FIND ALL
  // ===========================================================================
  async findAll(filters: GlobalDistributorFiltersDto): Promise<{
    items: GlobalDistributor[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const qb = this.distributorRepo.createQueryBuilder('d');
    this.applyFilters(qb, filters);

    const sortMap: Record<string, string> = {
      name: 'd.name',
      code: 'd.code',
      province: 'd.province',
      created_at: 'd.created_at',
      updated_at: 'd.updated_at',
    };
    const sortColumn = sortMap[filters.sortBy ?? 'name'] ?? 'd.name';
    qb.orderBy(sortColumn, filters.sortOrder ?? 'ASC');
    // tie-breaker برای صفحه‌بندی پایدار
    if (sortColumn !== 'd.id') qb.addOrderBy('d.id', 'ASC');

    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(200, Math.max(1, filters.limit ?? 20));
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ===========================================================================
  // SEARCH (سبک)
  // ===========================================================================
  async search(query?: string, limit = 20) {
    const cappedLimit = Math.min(100, Math.max(1, limit));
    const qb = this.distributorRepo
      .createQueryBuilder('d')
      .select(['d.id', 'd.code', 'd.name', 'd.province', 'd.city', 'd.is_verified'])
      .where('d.is_enabled = true');

    if (query?.trim()) {
      const term = `%${query.trim()}%`;
      const exact = query.trim();
      qb.andWhere(
        '(d.name ILIKE :term OR d.name_en ILIKE :term OR d.code ILIKE :term OR d.national_id = :exact OR d.mobile = :exact OR d.phone = :exact)',
        { term, exact },
      );
    }

    qb.orderBy('d.name', 'ASC').take(cappedLimit);
    return qb.getMany();
  }

  // ===========================================================================
  // STATS — آمار تعداد محصولات
  // ===========================================================================
  /**
   * آمار تعداد محصولات متصل به توزیع‌کننده.
   *
   * @returns تعداد کل، فعال، غیرفعال
   */
  async getStats(id: string): Promise<{
    total_products: number;
    active_products: number;
    inactive_products: number;
  }> {
    await this.findOne(id);

    const raw = await this.linkRepo
      .createQueryBuilder('dp')
      .select('COUNT(*)', 'total_products')
      .addSelect(
        'COUNT(*) FILTER (WHERE dp.is_enabled = true)',
        'active_products',
      )
      .addSelect(
        'COUNT(*) FILTER (WHERE dp.is_enabled = false)',
        'inactive_products',
      )
      .where('dp.distributor_id = :id', { id })
      .getRawOne<{
        total_products: string;
        active_products: string;
        inactive_products: string;
      }>();

    return {
      total_products: Number(raw?.total_products ?? 0),
      active_products: Number(raw?.active_products ?? 0),
      inactive_products: Number(raw?.inactive_products ?? 0),
    };
  }

  // ===========================================================================
  // VERIFY
  // ===========================================================================
  async verify(id: string, userId: string): Promise<GlobalDistributor> {
    const d = await this.findOne(id);
    if (d.is_verified) {
      throw new BadRequestException('این توزیع‌کننده از قبل تأیید شده است');
    }

    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(GlobalDistributor, id, {
        is_verified: true,
        updated_by: userId,
      });
    });

    this.logger.log(`Distributor verified: id=${id}, by=${userId}`);
    return this.findOne(id);
  }

  // ===========================================================================
  // SOFT DELETE / RESTORE
  // ===========================================================================
  /**
   * غیرفعال‌سازی توزیع‌کننده.
   *
   * @param force اگر true باشد، حتی با وجود محصول فعال غیرفعال می‌شود
   */
  async remove(
    id: string,
    userId: string,
    force = false,
  ): Promise<{ success: boolean; affected_products: number }> {
    await this.findOne(id);

    const activeLinks = await this.linkRepo.count({
      where: { distributor_id: id, is_enabled: true },
    });

    if (activeLinks > 0 && !force) {
      throw new ConflictException(
        `این توزیع‌کننده ${activeLinks} محصول فعال دارد. ابتدا اتصال‌ها را غیرفعال کنید یا از force=true استفاده کنید.`,
      );
    }

    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(GlobalDistributor, id, {
        is_enabled: false,
        updated_by: userId,
      });
    });

    this.logger.log(`Distributor soft-deleted: id=${id}, by=${userId}`);
    return { success: true, affected_products: activeLinks };
  }

  async restore(id: string, userId: string): Promise<GlobalDistributor> {
    const d = await this.distributorRepo.findOne({ where: { id } });
    if (!d) throw new NotFoundException('توزیع‌کننده یافت نشد');
    if (d.is_enabled) throw new BadRequestException('این توزیع‌کننده از قبل فعال است');

    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(GlobalDistributor, id, {
        is_enabled: true,
        updated_by: userId,
      });
    });

    return this.findOne(id);
  }

  // ===========================================================================
  // BULK OPERATIONS
  // ===========================================================================
  async bulkRemove(ids: string[], userId: string) {
    if (!ids?.length) throw new BadRequestException('لیست شناسه‌ها خالی است');
    if (ids.length > 500) throw new BadRequestException('حداکثر ۵۰۰ رکورد در هر بار');

    let success = 0;
    const errors: Array<{ id: string; message: string }> = [];

    for (const id of ids) {
      try {
        await this.remove(id, userId, true);
        success++;
      } catch (e: any) {
        errors.push({ id, message: e.message ?? 'خطای نامشخص' });
      }
    }

    return {
      success_count: success,
      failed_count: errors.length,
      errors,
    };
  }

  async bulkRestore(ids: string[], userId: string) {
    if (!ids?.length) throw new BadRequestException('لیست شناسه‌ها خالی است');
    if (ids.length > 500) throw new BadRequestException('حداکثر ۵۰۰ رکورد در هر بار');

    let success = 0;
    const errors: Array<{ id: string; message: string }> = [];

    for (const id of ids) {
      try {
        await this.restore(id, userId);
        success++;
      } catch (e: any) {
        errors.push({ id, message: e.message ?? 'خطای نامشخص' });
      }
    }

    return {
      success_count: success,
      failed_count: errors.length,
      errors,
    };
  }

  // ===========================================================================
  // HARD DELETE
  // ===========================================================================
  async hardDelete(id: string): Promise<{ success: boolean }> {
    await this.findOne(id);

    const totalLinks = await this.linkRepo.count({
      where: { distributor_id: id },
    });
    if (totalLinks > 0) {
      throw new ConflictException(
        `این توزیع‌کننده ${totalLinks} اتصال محصول دارد (فعال یا غیرفعال) و قابل حذف فیزیکی نیست.`,
      );
    }

    await this.distributorRepo.delete(id);
    this.logger.warn(`Distributor HARD-deleted: id=${id}`);
    return { success: true };
  }

  // ===========================================================================
  // HELPERS
  // ===========================================================================
  private applyFilters(
    qb: SelectQueryBuilder<GlobalDistributor>,
    f: GlobalDistributorFiltersDto,
  ) {
    if (f.search?.trim()) {
      const term = `%${f.search.trim()}%`;
      const exact = f.search.trim();
      qb.andWhere(
        '(d.name ILIKE :term OR d.name_en ILIKE :term OR d.code ILIKE :term OR d.national_id = :exact OR d.mobile = :exact OR d.phone = :exact)',
        { term, exact },
      );
    }
    if (f.province) qb.andWhere('d.province = :p', { p: f.province });
    if (f.city) qb.andWhere('d.city = :c', { c: f.city });
    if (f.is_verified !== undefined) {
      qb.andWhere('d.is_verified = :v', { v: f.is_verified });
    }
    if (f.is_enabled !== undefined) {
      qb.andWhere('d.is_enabled = :e', { e: f.is_enabled });
    }
  }
}