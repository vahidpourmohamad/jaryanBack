// src/modules/global-catalog/services/global-distributor-products.service.ts

import {
  Injectable, NotFoundException, ConflictException,
  BadRequestException, Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager, SelectQueryBuilder } from 'typeorm';

import { GlobalDistributorProduct } from '../entities/global-distributor-product.entity';
import { GlobalDistributor } from '../entities/global-distributor.entity';
import { GlobalProduct } from '../entities/global-product.entity';
import { CreateGlobalDistributorProductDto } from '../dto/create-global-distributor-product.dto';
import { DistributorProductFiltersDto } from '../dto/distributor-product-filters.dto';

/**
 * سرویس مدیریت اتصال توزیع‌کننده ↔ محصول.
 *
 * قابلیت‌ها:
 *  - اتصال یک محصول به توزیع‌کننده
 *  - اتصال دسته‌ای محصولات
 *  - قطع اتصال (soft delete)
 *  - بازیابی اتصال
 *  - یافتن همه توزیع‌کنندگان یک محصول (مقایسه)
 *  - یافتن همه محصولات یک توزیع‌کننده
 */
@Injectable()
export class GlobalDistributorProductsService {
  private readonly logger = new Logger(GlobalDistributorProductsService.name);

  constructor(
    @InjectRepository(GlobalDistributorProduct)
    private readonly linkRepo: Repository<GlobalDistributorProduct>,
    @InjectRepository(GlobalDistributor)
    private readonly distributorRepo: Repository<GlobalDistributor>,
    @InjectRepository(GlobalProduct)
    private readonly productRepo: Repository<GlobalProduct>,
    private readonly dataSource: DataSource,
  ) {}

  private async setUserContext(manager: EntityManager, userId?: string) {
    if (userId) {
      await manager.query(
        `SELECT set_config('app.current_user_id', $1, true)`,
        [userId],
      );
    }
  }

  // ===========================================================================
  // CREATE LINK
  // ===========================================================================
  /**
   * اتصال یک محصول به توزیع‌کننده.
   *
   * @throws NotFoundException اگر توزیع‌کننده یا محصول نباشد
   * @throws ConflictException اگر اتصال فعال قبلی باشد
   */
  async create(
    dto: CreateGlobalDistributorProductDto,
    userId: string,
  ): Promise<GlobalDistributorProduct> {
    // بررسی وجود توزیع‌کننده
    const distributor = await this.distributorRepo.findOne({
      where: { id: dto.distributor_id },
    });
    if (!distributor) throw new NotFoundException('توزیع‌کننده یافت نشد');

    // بررسی وجود محصول
    const product = await this.productRepo.findOne({
      where: { id: dto.global_product_id },
    });
    if (!product) throw new NotFoundException('محصول یافت نشد');

    // بررسی عدم وجود اتصال فعال قبلی
    const existing = await this.linkRepo.findOne({
      where: {
        distributor_id: dto.distributor_id,
        global_product_id: dto.global_product_id,
        is_enabled: true,
      },
    });
    if (existing) {
      throw new ConflictException('این محصول قبلاً به این توزیع‌کننده متصل شده است');
    }

    return this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);

      const entity = manager.create(GlobalDistributorProduct, {
        distributor_id: dto.distributor_id,
        global_product_id: dto.global_product_id,
        is_enabled: true,
        attributes: dto.attributes ?? {},
        notes: dto.notes ?? null,
        created_by: userId,
      } as GlobalDistributorProduct);

      const saved = await manager.save(GlobalDistributorProduct, entity);
      this.logger.log(
        `DistributorProduct linked: distributor=${dto.distributor_id}, product=${dto.global_product_id}, by=${userId}`,
      );
      return saved;
    });
  }

  // ===========================================================================
  // BULK LINK
  // ===========================================================================
  /**
   * اتصال دسته‌ای محصولات به یک توزیع‌کننده.
   * حداقل یک محصول باید موفق شود.
   */
  async bulkLink(
    distributorId: string,
    productIds: string[],
    userId: string,
    notes?: string,
  ): Promise<{
    success_count: number;
    failed_count: number;
    errors: Array<{ product_id: string; message: string }>;
  }> {
    if (!productIds?.length) {
      throw new BadRequestException('لیست محصولات خالی است');
    }
    if (productIds.length > 500) {
      throw new BadRequestException('حداکثر ۵۰۰ محصول در هر بار');
    }

    // بررسی وجود توزیع‌کننده یک‌بار برای همه
    const distributor = await this.distributorRepo.findOne({
      where: { id: distributorId },
    });
    if (!distributor) throw new NotFoundException('توزیع‌کننده یافت نشد');

    let success = 0;
    const errors: Array<{ product_id: string; message: string }> = [];

    for (const pid of productIds) {
      try {
        await this.create(
          {
            distributor_id: distributorId,
            global_product_id: pid,
            notes,
          } as CreateGlobalDistributorProductDto,
          userId,
        );
        success++;
      } catch (e: any) {
        errors.push({ product_id: pid, message: e.message ?? 'خطای نامشخص' });
      }
    }

    this.logger.log(
      `Bulk link: distributor=${distributorId}, success=${success}, failed=${errors.length}, by=${userId}`,
    );

    return {
      success_count: success,
      failed_count: errors.length,
      errors,
    };
  }

  // ===========================================================================
  // FIND ONE
  // ===========================================================================
  async findOne(id: string): Promise<GlobalDistributorProduct> {
    const link = await this.linkRepo.findOne({
      where: { id },
      relations: ['distributor', 'product'],
    });
    if (!link) throw new NotFoundException('اتصال محصول به توزیع‌کننده یافت نشد');
    return link;
  }

  // ===========================================================================
  // FIND ALL
  // ===========================================================================
  async findAll(filters: DistributorProductFiltersDto): Promise<{
    items: GlobalDistributorProduct[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const qb = this.linkRepo
      .createQueryBuilder('dp')
      .leftJoinAndSelect('dp.distributor', 'd')
      .leftJoinAndSelect('dp.product', 'p');

    this.applyFilters(qb, filters);

    const sortMap: Record<string, string> = {
      created_at: 'dp.created_at',
      updated_at: 'dp.updated_at',
      product_name: 'p.name',
    };
    const sortColumn = sortMap[filters.sortBy ?? 'created_at'] ?? 'dp.created_at';
    qb.orderBy(sortColumn, filters.sortOrder ?? 'DESC');
    if (sortColumn !== 'dp.id') qb.addOrderBy('dp.id', 'ASC');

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
  // BY DISTRIBUTOR
  // ===========================================================================
  /**
   * همه محصولات یک توزیع‌کننده.
   */
  async findByDistributor(
    distributorId: string,
    filters?: Partial<DistributorProductFiltersDto>,
  ) {
    return this.findAll({
      ...(filters ?? {}),
      distributor_id: distributorId,
      is_enabled: filters?.is_enabled ?? true,
    } as DistributorProductFiltersDto);
  }

  // ===========================================================================
  // BY PRODUCT
  // ===========================================================================
  /**
   * همه توزیع‌کنندگانی که یک محصول را دارند.
   * (برای مقایسه — چه کسانی این محصول را می‌فروشند؟)
   */
  async findByProduct(
    productId: string,
    filters?: Partial<DistributorProductFiltersDto>,
  ) {
    return this.findAll({
      ...(filters ?? {}),
      global_product_id: productId,
      is_enabled: filters?.is_enabled ?? true,
    } as DistributorProductFiltersDto);
  }

  // ===========================================================================
  // REMOVE / RESTORE
  // ===========================================================================
  /**
   * قطع اتصال (soft delete).
   */
  async remove(id: string, userId: string): Promise<{ success: boolean }> {
    await this.findOne(id);

    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(GlobalDistributorProduct, id, {
        is_enabled: false,
        updated_by: userId,
      });
    });

    this.logger.log(`DistributorProduct unlinked: id=${id}, by=${userId}`);
    return { success: true };
  }

  /**
   * بازیابی اتصال.
   */
  async restore(id: string, userId: string): Promise<GlobalDistributorProduct> {
    const link = await this.linkRepo.findOne({ where: { id } });
    if (!link) throw new NotFoundException('اتصال یافت نشد');
    if (link.is_enabled) throw new BadRequestException('این اتصال از قبل فعال است');

    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(GlobalDistributorProduct, id, {
        is_enabled: true,
        updated_by: userId,
      });
    });

    return this.findOne(id);
  }

  // ===========================================================================
  // HARD DELETE (فقط برای رکوردهای غیرفعال)
  // ===========================================================================
  async hardDelete(id: string): Promise<{ success: boolean }> {
    const link = await this.linkRepo.findOne({ where: { id } });
    if (!link) throw new NotFoundException('اتصال یافت نشد');
    if (link.is_enabled) {
      throw new BadRequestException(
        'ابتدا اتصال را غیرفعال کنید، سپس حذف فیزیکی مجاز است',
      );
    }
    await this.linkRepo.delete(id);
    return { success: true };
  }

  // ===========================================================================
  // HELPERS
  // ===========================================================================
  private applyFilters(
    qb: SelectQueryBuilder<GlobalDistributorProduct>,
    f: DistributorProductFiltersDto,
  ) {
    if (f.distributor_id) {
      qb.andWhere('dp.distributor_id = :did', { did: f.distributor_id });
    }
    if (f.global_product_id) {
      qb.andWhere('dp.global_product_id = :pid', { pid: f.global_product_id });
    }
    if (f.is_enabled !== undefined) {
      qb.andWhere('dp.is_enabled = :e', { e: f.is_enabled });
    }
    if (f.search?.trim()) {
      const term = `%${f.search.trim()}%`;
      const exact = f.search.trim();
      qb.andWhere(
        '(p.name ILIKE :term OR p.name_en ILIKE :term OR p.gs1_barcode = :exact OR p.national_barcode = :exact)',
        { term, exact },
      );
    }
  }
}