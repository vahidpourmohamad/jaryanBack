// src/modules/global-catalog/services/global-manufacturers.service.ts

import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  DataSource,
  EntityManager,
  SelectQueryBuilder,
  ILike,
} from 'typeorm';

import { GlobalManufacturer } from '../entities/global-manufacturer.entity';
import { GlobalProduct } from '../entities/global-product.entity';
import { CreateGlobalManufacturerDto } from '../dto/create-global-manufacturer.dto';
import { UpdateGlobalManufacturerDto } from '../dto/update-global-manufacturer.dto';
import { GlobalManufacturerFiltersDto } from '../dto/global-manufacturer-filters.dto';

/**
 * سرویس مدیریت تولیدکنندگان گلوبال سوپرمارکتی.
 *
 * قابلیت‌ها:
 *  - CRUD کامل با بررسی یکتایی کد
 *  - جستجوی متنی + فیلتر پیشرفته + صفحه‌بندی + مرتب‌سازی
 *  - soft delete و restore
 *  - جلوگیری از حذف تولیدکننده‌ای که محصول متصل دارد
 *  - آمار تعداد محصولات هر تولیدکننده
 *  - عملیات دسته‌ای (bulk delete/restore)
 *
 * تمام عملیات نوشتن داخل تراکنش انجام می‌شود و context کاربر
 * (app.current_user_id) برای تریگر حسابرسی در session ست می‌شود.
 */
@Injectable()
export class GlobalManufacturersService {
  private readonly logger = new Logger(GlobalManufacturersService.name);

  constructor(
    @InjectRepository(GlobalManufacturer)
    private readonly manufacturerRepo: Repository<GlobalManufacturer>,
    @InjectRepository(GlobalProduct)
    private readonly productRepo: Repository<GlobalProduct>,
    private readonly dataSource: DataSource,
  ) {}

  // ===========================================================================
  // HELPER: تنظیم context کاربر در session تراکنش
  // ===========================================================================
  /**
   * ست کردن شناسه کاربر در session تراکنش فعلی.
   *
   * پارامتر سوم `true` یعنی transaction-local: بعد از commit/rollback
   * خودکار پاک می‌شود، بنابراین در connection pool بین درخواست‌ها
   * تداخلی ایجاد نمی‌کند.
   */
  private async setUserContext(
    manager: EntityManager,
    userId?: string,
  ): Promise<void> {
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
   * ایجاد تولیدکننده جدید.
   *
   * بررسی‌ها:
   *  - یکتایی کد (در سطح دیتابیس هم UNIQUE وجود دارد)
   *  - اعتبار کد کشور (۲ حرفی)
   *  - نرمال‌سازی مقادیر ورودی (trim + uppercase برای کد)
   *
   * @param dto داده‌های ورودی
   * @param userId شناسه کاربر ایجادکننده
   * @returns موجودیت ایجادشده
   * @throws ConflictException اگر کد تکراری باشد
   */
  async create(
    dto: CreateGlobalManufacturerDto,
    userId: string,
  ): Promise<GlobalManufacturer> {
    // نرمال‌سازی کد
    const normalizedCode = dto.code.trim().toUpperCase();

    // بررسی یکتایی کد (قبل از رسیدن به constraint دیتابیس)
    const existing = await this.manufacturerRepo.findOne({
      where: { code: normalizedCode },
    });
    if (existing) {
      throw new ConflictException(
        `تولیدکننده‌ای با کد «${normalizedCode}» قبلاً ثبت شده است`,
      );
    }

    // بررسی شناسه ملی تکراری (اختیاری ولی توصیه‌شده)
    if (dto.national_id) {
      const dupNational = await this.manufacturerRepo.findOne({
        where: { national_id: dto.national_id.trim() },
      });
      if (dupNational) {
        throw new ConflictException(
          `تولیدکننده‌ای با شناسه ملی «${dto.national_id}» قبلاً ثبت شده است`,
        );
      }
    }

    return this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);

      const entity = manager.create(GlobalManufacturer, {
        code: normalizedCode,
        name: dto.name.trim(),
        name_en: dto.name_en?.trim() ?? null,
        country_code: (dto.country_code ?? 'IR').toUpperCase(),
        national_id: dto.national_id?.trim() ?? null,
        website: dto.website?.trim() ?? null,
        logo_url: dto.logo_url?.trim() ?? null,
        is_enabled: dto.is_enabled ?? true,
        notes: dto.notes ?? null,
        created_by: userId,
      });

      const saved = await manager.save(GlobalManufacturer, entity);

      this.logger.log(
        `Manufacturer created: id=${saved.id}, code=${saved.code}, by=${userId}`,
      );

      return saved;
    });
  }

  // ===========================================================================
  // UPDATE
  // ===========================================================================
  /**
   * ویرایش تولیدکننده موجود.
   *
   * بررسی‌ها:
   *  - وجود رکورد
   *  - یکتایی کد جدید (در صورت تغییر)
   *  - یکتایی شناسه ملی جدید (در صورت تغییر)
   *
   * @param id شناسه تولیدکننده
   * @param dto داده‌های به‌روزرسانی (همه فیلدها اختیاری)
   * @param userId شناسه کاربر ویرایش‌کننده
   * @returns موجودیت به‌روزشده
   */
  async update(
    id: string,
    dto: UpdateGlobalManufacturerDto,
    userId: string,
  ): Promise<GlobalManufacturer> {
    // بررسی وجود رکورد
    await this.findOne(id);

    // نرمال‌سازی و بررسی یکتایی کد (در صورت تغییر)
    let normalizedCode: string | undefined;
    if (dto.code !== undefined) {
      normalizedCode = dto.code.trim().toUpperCase();
      const dup = await this.manufacturerRepo.findOne({
        where: { code: normalizedCode },
      });
      if (dup && dup.id !== id) {
        throw new ConflictException(
          `تولیدکننده‌ای با کد «${normalizedCode}» قبلاً ثبت شده است`,
        );
      }
    }

    // بررسی یکتایی شناسه ملی (در صورت تغییر)
    if (dto.national_id !== undefined && dto.national_id !== null) {
      const dupNational = await this.manufacturerRepo.findOne({
        where: { national_id: dto.national_id.trim() },
      });
      if (dupNational && dupNational.id !== id) {
        throw new ConflictException(
          `تولیدکننده‌ای با شناسه ملی «${dto.national_id}» قبلاً ثبت شده است`,
        );
      }
    }

    return this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);

      // ساخت patch — فقط فیلدهای ارائه‌شده
      const patch: Partial<GlobalManufacturer> = { updated_by: userId };

      if (normalizedCode !== undefined) patch.code = normalizedCode;
      if (dto.name !== undefined) patch.name = dto.name.trim();
      if (dto.name_en !== undefined) patch.name_en = dto.name_en?.trim() ?? null;
      if (dto.country_code !== undefined) {
        patch.country_code = dto.country_code.toUpperCase();
      }
      if (dto.national_id !== undefined) {
        patch.national_id = dto.national_id?.trim() ?? null;
      }
      if (dto.website !== undefined) {
        patch.website = dto.website?.trim() ?? null;
      }
      if (dto.logo_url !== undefined) {
        patch.logo_url = dto.logo_url?.trim() ?? null;
      }
      if (dto.is_enabled !== undefined) patch.is_enabled = dto.is_enabled;
      if (dto.notes !== undefined) patch.notes = dto.notes ?? null;

      await manager.update(GlobalManufacturer, id, patch);

      this.logger.log(
        `Manufacturer updated: id=${id}, by=${userId}, fields=${Object.keys(patch).join(',')}`,
      );

      return manager.findOneOrFail(GlobalManufacturer, { where: { id } });
    });
  }

  // ===========================================================================
  // FIND ONE
  // ===========================================================================
  /**
   * دریافت یک تولیدکننده با شناسه.
   *
   * @throws NotFoundException اگر پیدا نشود
   */
  async findOne(id: string): Promise<GlobalManufacturer> {
    const m = await this.manufacturerRepo.findOne({ where: { id } });
    if (!m) {
      throw new NotFoundException('تولیدکننده یافت نشد');
    }
    return m;
  }

  /**
   * دریافت یک تولیدکننده با کد (برای lookup در import یا سرویس‌های دیگر).
   */
  async findByCode(code: string): Promise<GlobalManufacturer | null> {
    return this.manufacturerRepo.findOne({
      where: { code: code.trim().toUpperCase() },
    });
  }

  // ===========================================================================
  // FIND ALL (با فیلتر پیشرفته)
  // ===========================================================================
  /**
   * دریافت لیست تولیدکنندگان با فیلتر، صفحه‌بندی و مرتب‌سازی.
   *
   * @param filters فیلترهای جستجو
   * @returns لیست صفحه‌بندی‌شده
   */
  async findAll(filters: GlobalManufacturerFiltersDto): Promise<{
    items: GlobalManufacturer[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const qb = this.manufacturerRepo.createQueryBuilder('m');

    this.applyFilters(qb, filters);

    // مرتب‌سازی (نام ستون‌ها map به alias جدول)
    const sortByMap: Record<string, string> = {
      name: 'm.name',
      code: 'm.code',
      created_at: 'm.created_at',
      updated_at: 'm.updated_at',
      country_code: 'm.country_code',
    };
    const sortColumn = sortByMap[filters.sortBy ?? 'name'] ?? 'm.name';
    const sortOrder = filters.sortOrder ?? 'ASC';
    qb.orderBy(sortColumn, sortOrder);
    // تای‌بریکر برای صفحه‌بندی پایدار
    if (sortColumn !== 'm.id') qb.addOrderBy('m.id', 'ASC');

    // صفحه‌بندی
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
  // SEARCH (ساده — برای dropdown و autocomplete)
  // ===========================================================================
  /**
   * جستجوی سبک برای dropdown/autocomplete.
   * فقط فیلدهای ضروری برمی‌گردد تا سبک باشد.
   *
   * @param query عبارت جستجو (نام، کد، شناسه ملی)
   * @param limit حداکثر تعداد نتایج (پیش‌فرض ۲۰، حداکثر ۱۰۰)
   */
  async search(
    query?: string,
    limit = 20,
  ): Promise<Array<Pick<GlobalManufacturer, 'id' | 'code' | 'name' | 'country_code'>>> {
    const cappedLimit = Math.min(100, Math.max(1, limit));

    const qb = this.manufacturerRepo
      .createQueryBuilder('m')
      .select(['m.id', 'm.code', 'm.name', 'm.country_code'])
      .where('m.is_enabled = true');

    if (query && query.trim()) {
      const term = `%${query.trim()}%`;
      qb.andWhere(
        '(m.name ILIKE :term OR m.name_en ILIKE :term OR m.code ILIKE :term OR m.national_id = :exact)',
        { term, exact: query.trim() },
      );
    }

    qb.orderBy('m.name', 'ASC').take(cappedLimit);

    return qb.getMany();
  }

  // ===========================================================================
  // STATS — آمار کلی تولیدکننده
  // ===========================================================================
  /**
   * دریافت آمار محصولات متصل به یک تولیدکننده.
   *
   * @param id شناسه تولیدکننده
   * @returns تعداد محصولات فعال/غیرفعال، میانگین قیمت، بازه قیمت
   */
  async getStats(id: string): Promise<{
    total_products: number;
    active_products: number;
    fresh_products: number;
    average_price: number;
    min_price: number;
    max_price: number;
  }> {
    await this.findOne(id); // بررسی وجود

    const raw = await this.productRepo
      .createQueryBuilder('p')
      .select('COUNT(*)', 'total_products')
      .addSelect('COUNT(*) FILTER (WHERE p.is_enabled = true)', 'active_products')
      .addSelect('COUNT(*) FILTER (WHERE p.is_fresh = true)', 'fresh_products')
      .addSelect('COALESCE(AVG(p.last_price)::bigint, 0)', 'average_price')
      .addSelect('COALESCE(MIN(p.last_price), 0)', 'min_price')
      .addSelect('COALESCE(MAX(p.last_price), 0)', 'max_price')
      .where('p.manufacturer_id = :id', { id })
      .getRawOne<{
        total_products: string;
        active_products: string;
        fresh_products: string;
        average_price: string;
        min_price: string;
        max_price: string;
      }>();

    return {
      total_products: Number(raw?.total_products ?? 0),
      active_products: Number(raw?.active_products ?? 0),
      fresh_products: Number(raw?.fresh_products ?? 0),
      average_price: Number(raw?.average_price ?? 0),
      min_price: Number(raw?.min_price ?? 0),
      max_price: Number(raw?.max_price ?? 0),
    };
  }

  // ===========================================================================
  // SOFT DELETE
  // ===========================================================================
  /**
   * غیرفعال‌سازی (soft delete) تولیدکننده.
   *
   * بررسی‌ها:
   *  - وجود رکورد
   *  - عدم وجود محصول فعال متصل (یا اجازه force)
   *
   * @param id شناسه تولیدکننده
   * @param userId شناسه کاربر
   * @param force اگر true باشد، حتی با وجود محصول فعال غیرفعال می‌شود
   */
  async remove(
    id: string,
    userId: string,
    force = false,
  ): Promise<{ success: boolean; affected_products: number }> {
    await this.findOne(id);

    // بررسی وابستگی محصولات فعال
    const activeProducts = await this.productRepo.count({
      where: { manufacturer_id: id, is_enabled: true },
    });

    if (activeProducts > 0 && !force) {
      throw new ConflictException(
        `این تولیدکننده ${activeProducts} محصول فعال دارد. ابتدا محصولات را غیرفعال کنید یا از حذف اجباری (force=true) استفاده کنید.`,
      );
    }

    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(GlobalManufacturer, id, {
        is_enabled: false,
        updated_by: userId,
      });
    });

    this.logger.log(
      `Manufacturer soft-deleted: id=${id}, by=${userId}, force=${force}`,
    );

    return { success: true, affected_products: activeProducts };
  }

  // ===========================================================================
  // RESTORE
  // ===========================================================================
  /**
   * بازیابی تولیدکننده غیرفعال‌شده.
   *
   * @param id شناسه تولیدکننده
   * @param userId شناسه کاربر
   */
  async restore(id: string, userId: string): Promise<GlobalManufacturer> {
    const m = await this.manufacturerRepo.findOne({ where: { id } });
    if (!m) {
      throw new NotFoundException('تولیدکننده یافت نشد');
    }

    if (m.is_enabled) {
      throw new BadRequestException('این تولیدکننده از قبل فعال است');
    }

    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(GlobalManufacturer, id, {
        is_enabled: true,
        updated_by: userId,
      });
    });

    return this.findOne(id);
  }

  // ===========================================================================
  // BULK SOFT DELETE
  // ===========================================================================
  /**
   * غیرفعال‌سازی دسته‌ای تولیدکنندگان.
   *
   * @param ids آرایه شناسه‌ها
   * @param userId شناسه کاربر
   * @returns تعداد موفق و ناموفق + لیست خطاها
   */
  async bulkRemove(
    ids: string[],
    userId: string,
  ): Promise<{
    success_count: number;
    failed_count: number;
    errors: Array<{ id: string; message: string }>;
  }> {
    if (!ids || ids.length === 0) {
      throw new BadRequestException('لیست شناسه‌ها خالی است');
    }
    if (ids.length > 500) {
      throw new BadRequestException('حداکثر ۵۰۰ رکورد در هر بار مجاز است');
    }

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

  // ===========================================================================
  // BULK RESTORE
  // ===========================================================================
  /**
   * بازیابی دسته‌ای تولیدکنندگان.
   */
  async bulkRestore(
    ids: string[],
    userId: string,
  ): Promise<{
    success_count: number;
    failed_count: number;
    errors: Array<{ id: string; message: string }>;
  }> {
    if (!ids || ids.length === 0) {
      throw new BadRequestException('لیست شناسه‌ها خالی است');
    }
    if (ids.length > 500) {
      throw new BadRequestException('حداکثر ۵۰۰ رکورد در هر بار مجاز است');
    }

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
  // HARD DELETE (فقط برای SUPER_ADMIN)
  // ===========================================================================
  /**
   * حذف فیزیکی تولیدکننده.
   * فقط زمانی مجاز است که هیچ محصولی (فعال یا غیرفعال) به آن متصل نباشد.
   *
   * @param id شناسه
   */
  async hardDelete(id: string): Promise<{ success: boolean }> {
    await this.findOne(id);

    const totalProducts = await this.productRepo.count({
      where: { manufacturer_id: id },
    });
    if (totalProducts > 0) {
      throw new ConflictException(
        `این تولیدکننده ${totalProducts} محصول متصل دارد (فعال یا غیرفعال) و قابل حذف فیزیکی نیست.`,
      );
    }

    await this.manufacturerRepo.delete(id);
    this.logger.warn(`Manufacturer HARD-deleted: id=${id}`);
    return { success: true };
  }

  // ===========================================================================
  // HELPERS
  // ===========================================================================
  /**
   * اعمال فیلترهای داینامیک روی QueryBuilder.
   */
  private applyFilters(
    qb: SelectQueryBuilder<GlobalManufacturer>,
    f: GlobalManufacturerFiltersDto,
  ): void {
    // جستجوی متنی
    if (f.search && f.search.trim()) {
      const term = `%${f.search.trim()}%`;
      const exact = f.search.trim();
      qb.andWhere(
        '(m.name ILIKE :term OR m.name_en ILIKE :term OR m.code ILIKE :term OR m.national_id = :exact)',
        { term, exact },
      );
    }

    // کد کشور
    if (f.country_code) {
      qb.andWhere('m.country_code = :cc', {
        cc: f.country_code.toUpperCase(),
      });
    }

    // وضعیت فعال
    if (f.is_enabled !== undefined) {
      qb.andWhere('m.is_enabled = :en', { en: f.is_enabled });
    }

    // شناسه ملی
    if (f.national_id) {
      qb.andWhere('m.national_id = :nid', { nid: f.national_id.trim() });
    }
  }
}